import type { KeyValueStorage } from './storage.type';

// Each database holds one object store; values go in by structured clone, keys out of line.
const DB_VERSION = 1;
const STORE_NAME = 'keyval';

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

// Key-value storage in one IndexedDB database. The connection opens on first use and is
// reused; if the browser closes it, the next call opens it again.
export class IndexedDBStorage implements KeyValueStorage {
  private readonly dbName: string;
  private connection: Promise<IDBDatabase> | null = null;

  public constructor(dbName: string) {
    this.dbName = dbName;
  }

  public static isSupported(): boolean {
    return typeof indexedDB !== 'undefined';
  }

  public async get<T>(key: string): Promise<T | undefined> {
    const db = await this.open();
    const store = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME);

    return (await toPromise(store.get(key))) as T | undefined;
  }

  public async set<T>(key: string, value: T): Promise<void> {
    const db = await this.open();
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).put(value, key);

    await toCommitted(transaction);
  }

  public async remove(key: string): Promise<void> {
    const db = await this.open();
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).delete(key);

    await toCommitted(transaction);
  }

  private open(): Promise<IDBDatabase> {
    this.connection ??= new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, DB_VERSION);

      request.onupgradeneeded = () => {
        request.result.createObjectStore(STORE_NAME);
      };
      request.onsuccess = () => {
        const db = request.result;
        // Another tab upgrading the database waits until every open connection closes.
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
        this.connection = null;
        reject(toError(request.error));
      };
    });

    return this.connection;
  }
}
