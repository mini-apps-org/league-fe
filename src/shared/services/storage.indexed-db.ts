import type { KeyValueStorage } from './storage.type';

// Values go in by structured clone, keys out of line.
// IndexedDB reports a failure as a DOMException, or null when it gives no reason.
const toError = (error: DOMException | null): Error => {
  return error ?? new Error('IndexedDB request failed');
};

const toPromise = <T>(request: IDBRequest<T>): Promise<T> => {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => {
      resolve(request.result);
    };
    request.onerror = () => {
      reject(toError(request.error));
    };
  });
};

// A write counts once its transaction commits, not when the request succeeds: until then the
// browser may still abort it.
const toCommitted = (transaction: IDBTransaction): Promise<void> => {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => {
      resolve();
    };
    transaction.onerror = () => {
      reject(toError(transaction.error));
    };
    transaction.onabort = () => {
      reject(toError(transaction.error));
    };
  });
};

// Key-value storage in one object store of an IndexedDB database. Several instances can share
// a database, one store each. The connection opens on first use and is reused; if the browser
// closes it, the next call opens it again.
export class IndexedDBStorage implements KeyValueStorage {
  private readonly dbName: string;
  private readonly storeName: string;
  private connection: Promise<IDBDatabase> | null = null;

  public constructor(dbName: string, storeName: string) {
    this.dbName = dbName;
    this.storeName = storeName;
  }

  public static isSupported(): boolean {
    return typeof indexedDB !== 'undefined';
  }

  public async get<T>(key: string): Promise<T | undefined> {
    const db = await this.open();
    const store = db.transaction(this.storeName, 'readonly').objectStore(this.storeName);

    return (await toPromise(store.get(key))) as T | undefined;
  }

  public async set<T>(key: string, value: T): Promise<void> {
    const db = await this.open();
    const transaction = db.transaction(this.storeName, 'readwrite');
    transaction.objectStore(this.storeName).put(value, key);

    await toCommitted(transaction);
  }

  public async remove(key: string): Promise<void> {
    const db = await this.open();
    const transaction = db.transaction(this.storeName, 'readwrite');
    transaction.objectStore(this.storeName).delete(key);

    await toCommitted(transaction);
  }

  public async keys(): Promise<string[]> {
    const db = await this.open();
    const store = db.transaction(this.storeName, 'readonly').objectStore(this.storeName);
    const keys = await toPromise(store.getAllKeys());

    return keys.filter((key) => typeof key === 'string');
  }

  private open(): Promise<IDBDatabase> {
    this.connection ??= this.connect().catch((error: unknown) => {
      this.connection = null;
      throw error;
    });

    return this.connection;
  }

  // A store can only be created in a version upgrade, so a store missing from an existing
  // database reopens it one version higher. It checks again after the upgrade, since another
  // instance may have taken that version for its own store first.
  private async connect(version?: number): Promise<IDBDatabase> {
    const db = await this.openVersion(version);
    if (db.objectStoreNames.contains(this.storeName)) {
      return db;
    }

    db.close();

    return this.connect(db.version + 1);
  }

  // Without a version, IndexedDB opens the current one, or creates version 1.
  private openVersion(version?: number): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, version);

      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(this.storeName)) {
          request.result.createObjectStore(this.storeName);
        }
      };
      request.onsuccess = () => {
        const db = request.result;
        // Another tab or instance upgrading the database waits until every open connection
        // closes.
        db.onversionchange = () => {
          db.close();
          this.connection = null;
        };
        // The browser closed it, for example when the user cleared site data.
        db.onclose = () => {
          this.connection = null;
        };
        resolve(db);
      };
      request.onerror = () => {
        reject(toError(request.error));
      };
    });
  }
}
