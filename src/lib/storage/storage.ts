export type StoredObject = {
  key: string;
  contentType: string;
  size: number;
  checksum: string;
};

export interface PrivateObjectStorage {
  put(input: {
    key: string;
    contentType: string;
    body: Uint8Array;
    checksum: string;
  }): Promise<StoredObject>;
  get(key: string): Promise<Uint8Array | null>;
  delete(key: string): Promise<void>;
}
