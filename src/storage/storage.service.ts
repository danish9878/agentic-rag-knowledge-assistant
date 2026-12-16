export interface StoredFile {
  key: string;
}

export abstract class StorageService {
  /** Persist raw bytes, return a key used to retrieve them later. */
  abstract save(buffer: Buffer, originalName: string): Promise<StoredFile>;

  /** Read raw bytes back by key. */
  abstract read(key: string): Promise<Buffer>;

  /** Remove a stored file by key. */
  abstract delete(key: string): Promise<void>;
}
