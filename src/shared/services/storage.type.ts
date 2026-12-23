// A key-value store on this device. Async so IndexedDB and localStorage share one shape and a
// caller can swap one for the other. `get` trusts the stored value to be a T: nothing is
// validated on the way out, so keep one value type per key.
export interface KeyValueStorage {
  get<T>(key: string): Promise<T | undefined>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  // Every key held, for a caller that cleans up after itself.
  keys(): Promise<string[]>;
}
