import { describe, expect, it } from "vitest";

import { MemoryPrivateObjectStorage } from "./memory-storage";

describe("MemoryPrivateObjectStorage", () => {
  it("copies private object bytes on write and read", async () => {
    const storage = new MemoryPrivateObjectStorage();
    const body = new Uint8Array([1, 2, 3]);

    const stored = await storage.put({
      key: "documents/demo",
      contentType: "application/pdf",
      body,
      checksum: "sha256:demo",
    });
    body[0] = 9;

    expect(stored.size).toBe(3);
    expect(await storage.get("documents/demo")).toEqual(
      new Uint8Array([1, 2, 3]),
    );

    await storage.delete("documents/demo");
    expect(await storage.get("documents/demo")).toBeNull();
  });
});
