import type { KeyValueStorage } from './storage.type';

// Key-value storage in localStorage, as JSON under a prefix so its keys don't collide with
// anything else the app keeps there.
export class LocalStorage implements KeyValueStorage {
  private readonly prefix: string;

  public constructor(prefix: string) {
    this.prefix = prefix;
  }

  // localStorage is synchronous; each call runs inside a promise so a throw (full quota,
  // blocked storage, bad JSON) becomes a rejection.
  public get<T>(key: string): Promise<T | undefined> {
    return new Promise((resolve) => {
      const raw = localStorage.getItem(this.toStorageKey(key));

      if (raw === null) {
        resolve(undefined);
        return;
      }

      resolve(JSON.parse(raw) as T);
    });
  }

  public set<T>(key: string, value: T): Promise<void> {
    return new Promise((resolve) => {
      localStorage.setItem(this.toStorageKey(key), JSON.stringify(value));
      resolve();
    });
  }

  public remove(key: string): Promise<void> {
    return new Promise((resolve) => {
      localStorage.removeItem(this.toStorageKey(key));
      resolve();
    });
  }

  private toStorageKey(key: string): string {
    return `${this.prefix}:${key}`;
  }
}
