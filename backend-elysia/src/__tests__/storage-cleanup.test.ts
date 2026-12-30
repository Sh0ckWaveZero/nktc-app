import { beforeEach, describe, expect, it, mock } from "bun:test";

const mockDeleteFile = mock();

mock.module("@/libs/storage", () => ({
  storage: { deleteFile: mockDeleteFile },
}));

mock.module("@/infrastructure/logging", () => ({
  logger: { info: mock(), warn: mock(), error: mock(), debug: mock() },
  createLogger: () => ({ info: mock(), warn: mock(), error: mock(), debug: mock() }),
}));

const { deleteStorageObjectsBestEffort, extractStorageKey } = await import("@/libs/storage-cleanup");

describe("storage-cleanup", () => {
  beforeEach(() => {
    mockDeleteFile.mockReset();
    mockDeleteFile.mockResolvedValue(undefined);
  });

  it("extracts object keys from relative and absolute /statics URLs", () => {
    expect(extractStorageKey("/statics/avatars/a.webp")).toBe("avatars/a.webp");
    expect(extractStorageKey("https://api.nktc-stu.com/statics/visits/1.webp")).toBe("visits/1.webp");
    expect(extractStorageKey("data:image/png;base64,AAAA")).toBeNull();
    expect(extractStorageKey("/statics/../secret.txt")).toBeNull();
    expect(extractStorageKey("/other/a.webp")).toBeNull();
  });

  it("deduplicates keys and ignores individual delete errors", async () => {
    mockDeleteFile.mockRejectedValueOnce(new Error("NoSuchKey")).mockResolvedValueOnce(undefined);
    await deleteStorageObjectsBestEffort([
      "/statics/avatars/a.webp",
      "/statics/avatars/a.webp",
      "/statics/visits/b.webp",
      null,
    ]);
    expect(mockDeleteFile).toHaveBeenCalledTimes(2);
    expect(mockDeleteFile).toHaveBeenCalledWith("avatars/a.webp");
    expect(mockDeleteFile).toHaveBeenCalledWith("visits/b.webp");
  });
});
