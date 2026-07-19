import type { PrivateObjectStorage, StoredObject } from "./storage";

export class MemoryPrivateObjectStorage implements PrivateObjectStorage {
  readonly #objects = new Map<string, Uint8Array>();

  async put(input: {
    key: string;
    contentType: string;
    body: Uint8Array;
    checksum: string;
  }): Promise<StoredObject> {
    this.#objects.set(input.key, input.body.slice());
    return {
      key: input.key,
      contentType: input.contentType,
      size: input.body.byteLength,
      checksum: input.checksum,
    };
  }

  async get(key: string): Promise<Uint8Array | null> {
    return this.#objects.get(key)?.slice() ?? null;
  }

  async delete(key: string): Promise<void> {
    this.#objects.delete(key);
  }
}
