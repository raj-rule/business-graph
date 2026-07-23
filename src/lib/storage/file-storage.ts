import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { serverEnvironment } from "@/lib/env/server";
import type { PrivateObjectStorage, StoredObject } from "@/lib/storage/storage";

function safeObjectPath(root: string, key: string): string {
  if (!/^[a-zA-Z0-9][a-zA-Z0-9/_-]*$/.test(key)) {
    throw new Error("Invalid private object key");
  }
  const resolvedRoot = path.resolve(root);
  const resolved = path.resolve(resolvedRoot, key);
  if (!resolved.startsWith(`${resolvedRoot}${path.sep}`)) {
    throw new Error("Invalid private object key");
  }
  return resolved;
}

export class FilePrivateObjectStorage implements PrivateObjectStorage {
  constructor(private readonly root: string) {}

  async put(input: {
    key: string;
    contentType: string;
    body: Uint8Array;
    checksum: string;
  }): Promise<StoredObject> {
    const destination = safeObjectPath(this.root, input.key);
    const temporary = `${destination}.tmp`;
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(temporary, input.body, { flag: "wx" });
    await rename(temporary, destination);
    return {
      key: input.key,
      contentType: input.contentType,
      size: input.body.byteLength,
      checksum: input.checksum,
    };
  }

  async get(key: string): Promise<Uint8Array | null> {
    try {
      return await readFile(safeObjectPath(this.root, key));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
  }

  async delete(key: string): Promise<void> {
    await rm(safeObjectPath(this.root, key), { force: true });
  }
}

let storage: PrivateObjectStorage | undefined;

export function getPrivateObjectStorage(): PrivateObjectStorage {
  storage ??= new FilePrivateObjectStorage(
    path.resolve(
      /* turbopackIgnore: true */ process.cwd(),
      serverEnvironment.PRIVATE_STORAGE_PATH,
    ),
  );
  return storage;
}
