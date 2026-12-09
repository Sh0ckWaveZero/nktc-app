import { afterEach, beforeEach, describe, expect, it, mock } from "bun:test";
import { createHash } from "crypto";
import type { StorageClient, Storage } from "@/libs/storage";

mock.module("@/infrastructure/logging", () => ({
  logger: { info: mock(), warn: mock(), error: mock(), debug: mock() },
  createLogger: () => ({ info: mock(), warn: mock(), error: mock(), debug: mock() }),
}));

const { createStorage, resolveStorageConfig } = await import("@/libs/storage");

/** S3 client จำลองที่เก็บ object ในหน่วยความจำ */
function createFakeClient() {
  const objects = new Map<string, Buffer>();
  let isBucketReachable = true;

  const client: StorageClient = {
    file: mock((path: string) => ({
      arrayBuffer: async () => {
        const object = objects.get(path);
        if (!object) throw new Error("The specified key does not exist.");
        return object.buffer.slice(object.byteOffset, object.byteOffset + object.byteLength) as ArrayBuffer;
      },
    })),
    write: mock(async (path: string, data: Buffer) => {
      objects.set(path, Buffer.from(data));
      return data.byteLength;
    }),
    delete: mock(async (path: string) => {
      objects.delete(path);
    }),
    list: mock(async () => {
      if (!isBucketReachable) throw new Error("The specified bucket does not exist.");
      return { contents: [...objects.keys()].map((key) => ({ key })) };
    }),
  };

  return {
    client,
    setBucketReachable: (reachable: boolean) => {
      isBucketReachable = reachable;
    },
  };
}

const STORAGE_ENV_KEYS = [
  "MINIO_ENDPOINT",
  "STORAGE_ENDPOINT",
  "MINIO_PORT",
  "STORAGE_PORT",
  "MINIO_USE_SSL",
  "STORAGE_USE_SSL",
  "MINIO_REGION",
  "STORAGE_REGION",
  "MINIO_ACCESS_KEY",
  "MINIO_ROOT_USER",
  "STORAGE_ACCESS_KEY",
  "MINIO_SECRET_KEY",
  "MINIO_ROOT_PASSWORD",
  "STORAGE_SECRET_KEY",
] as const;

describe("storage", () => {
  let fake: ReturnType<typeof createFakeClient>;
  let storage: Storage;

  beforeEach(() => {
    fake = createFakeClient();
    storage = createStorage(() => fake.client, "test-bucket");
  });

  describe("ensureBucket", () => {
    it("marks storage connected after probing the bucket without writing to it", async () => {
      await storage.ensureBucket();

      expect(fake.client.list).toHaveBeenCalledWith({ maxKeys: 1 });
      expect(fake.client.write).not.toHaveBeenCalled();
      expect(storage.getStatus()).toEqual({ connected: true, bucket: "test-bucket" });
      expect(await storage.isAvailable()).toBe(true);
    });

    it("throws and stays disconnected when the bucket is missing", async () => {
      fake.setBucketReachable(false);

      await expect(storage.ensureBucket()).rejects.toThrow("bucket");
      expect(fake.client.write).not.toHaveBeenCalled();
      expect(storage.getStatus().connected).toBe(false);
      expect(await storage.isAvailable()).toBe(false);
    });
  });

  describe("uploadBase64", () => {
    it("stores the decoded bytes as <folder>/<md5>.webp and returns the key", async () => {
      const payload = Buffer.from("image-bytes");
      const key = await storage.uploadBase64(payload.toString("base64"));

      const hash = createHash("md5").update(payload).digest("hex");
      expect(key).toBe(`images/${hash}.webp`);
      expect(await storage.getFile(key)).toEqual(payload);
    });
  });

  describe("uploadBuffer", () => {
    it("stores the buffer under the given key and returns it", async () => {
      const payload = Buffer.from("report-bytes");

      const key = await storage.uploadBuffer(payload, "reports/q1.pdf", "application/pdf");

      expect(key).toBe("reports/q1.pdf");
      expect(await storage.getFile(key)).toEqual(payload);
    });
  });

  describe("getFile", () => {
    it("rejects when the object does not exist so the caller can map it to 404", async () => {
      await expect(storage.getFile("images/missing.webp")).rejects.toThrow("does not exist");
    });
  });

  describe("deleteFile", () => {
    it("removes the object", async () => {
      await storage.uploadBuffer(Buffer.from("temp"), "tmp/a.txt");

      await storage.deleteFile("tmp/a.txt");

      await expect(storage.getFile("tmp/a.txt")).rejects.toThrow("does not exist");
    });
  });

  it("getFileUrl returns the backend proxy path", () => {
    expect(storage.getFileUrl("images/a.webp")).toBe("/statics/images/a.webp");
  });
});

describe("resolveStorageConfig", () => {
  let savedEnv: Map<string, string | undefined>;

  beforeEach(() => {
    savedEnv = new Map(STORAGE_ENV_KEYS.map((key) => [key, process.env[key]]));
    for (const key of STORAGE_ENV_KEYS) delete process.env[key];
  });

  afterEach(() => {
    for (const [key, value] of savedEnv) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  it("defaults to http://localhost:9000 and region us-east-1", () => {
    expect(resolveStorageConfig()).toMatchObject({
      endpoint: "http://localhost:9000",
      region: "us-east-1",
      useSSL: false,
    });
  });

  it("builds an https endpoint with the configured port and region", () => {
    process.env.MINIO_ENDPOINT = "storage.internal";
    process.env.MINIO_PORT = "9443";
    process.env.MINIO_USE_SSL = "true";
    process.env.MINIO_REGION = "ap-southeast-1";
    process.env.MINIO_ACCESS_KEY = "key-from-env";
    process.env.MINIO_SECRET_KEY = "secret-from-env";

    expect(resolveStorageConfig()).toMatchObject({
      endpoint: "https://storage.internal:9443",
      region: "ap-southeast-1",
      accessKeyId: "key-from-env",
      secretAccessKey: "secret-from-env",
      useSSL: true,
    });
  });
});
