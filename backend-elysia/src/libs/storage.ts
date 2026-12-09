import "dotenv/config";
import fs from "fs";
import * as crypto from "crypto";
import { logger } from "../infrastructure/logging/index.ts";

const BUCKET_NAME = process.env.MINIO_BUCKET_NAME || process.env.STORAGE_BUCKET || process.env.MINIO_BUCKET || "nktc-uploads";
const DEFAULT_REGION = "us-east-1";
const DEFAULT_PORT = "9000";

/** ส่วนของ Bun.S3Client ที่ storage ใช้จริง — เล็กพอให้เทสต์สร้าง stub แทนได้โดยไม่ต้องต่อ network */
export interface StorageClient {
  file(path: string): { arrayBuffer(): Promise<ArrayBuffer> };
  write(path: string, data: Buffer, options?: { type?: string }): Promise<number>;
  delete(path: string): Promise<void>;
  list(input?: { maxKeys?: number } | null): Promise<unknown>;
}

export interface StorageConfig {
  endpoint: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  useSSL: boolean;
}

export interface Storage {
  readonly client: StorageClient;
  readonly bucket: string;
  ensureBucket(): Promise<void>;
  uploadBase64(base64Data: string, folder?: string): Promise<string>;
  uploadBuffer(buffer: Buffer, filename: string, contentType?: string): Promise<string>;
  getFile(filename: string): Promise<Buffer>;
  deleteFile(filename: string): Promise<void>;
  getFileUrl(filename: string): string;
  isAvailable(): Promise<boolean>;
  getStatus(): { connected: boolean; bucket: string };
}

/** อ่านค่าการเชื่อมต่อ storage จาก env (MINIO_* หรือ STORAGE_*) */
export function resolveStorageConfig(): StorageConfig {
  let host = process.env.MINIO_ENDPOINT || process.env.STORAGE_ENDPOINT || "localhost";

  // If endpoint is set to 'minio' (Docker container hostname) but app is running outside Docker, fallback to localhost
  if (host === "minio" && !fs.existsSync("/.dockerenv") && !process.env.DOCKER_CONTAINER) {
    host = "localhost";
  }

  const port = parseInt(process.env.MINIO_PORT || process.env.STORAGE_PORT || DEFAULT_PORT);
  const useSSL = (process.env.MINIO_USE_SSL || process.env.STORAGE_USE_SSL) === "true";

  return {
    endpoint: `${useSSL ? "https" : "http"}://${host}:${port}`,
    // ถ้า MinIO server ตั้ง MINIO_REGION ไว้ ฝั่งแอปต้องตั้งค่าเดียวกัน (client ไม่ได้ไป detect เอง)
    region: process.env.MINIO_REGION || process.env.STORAGE_REGION || DEFAULT_REGION,
    accessKeyId: process.env.MINIO_ACCESS_KEY || process.env.MINIO_ROOT_USER || process.env.STORAGE_ACCESS_KEY || "minioadmin",
    secretAccessKey: process.env.MINIO_SECRET_KEY || process.env.MINIO_ROOT_PASSWORD || process.env.STORAGE_SECRET_KEY || "minioadmin",
    bucket: BUCKET_NAME,
    useSSL,
  };
}

function createDefaultClient(): StorageClient {
  const config = resolveStorageConfig();
  logger.info("📀 Initializing storage client", {
    useSSL: config.useSSL,
    bucket: config.bucket,
  });

  // ส่ง credential ให้ครบทุกตัว: ถ้าเว้นว่าง Bun จะไปอ่าน S3_* / AWS_* จาก env เอง
  return new Bun.S3Client({
    accessKeyId: config.accessKeyId,
    secretAccessKey: config.secretAccessKey,
    bucket: config.bucket,
    endpoint: config.endpoint,
    region: config.region,
  });
}

/** สร้าง storage wrapper บน S3 client ที่กำหนด (แอปใช้ Bun.S3Client, เทสต์ใช้ stub) */
export function createStorage(getClient: () => StorageClient, bucket: string): Storage {
  let isConnected = false;

  return {
    get client() {
      return getClient();
    },
    bucket,

    async ensureBucket(): Promise<void> {
      try {
        // S3Client ไม่มี API ระดับ bucket — list 1 key เป็นวิธีเบาที่สุดที่ยืนยันว่า bucket มีอยู่และเข้าถึงได้
        await getClient().list({ maxKeys: 1 });
        isConnected = true;
        logger.info(`✅ Storage connected to bucket "${bucket}"`, {
          bucket,
          status: "connected",
        });
      } catch (error) {
        isConnected = false;
        logger.error("❌ Failed to reach storage bucket", {
          bucket,
          error: error instanceof Error ? error.message : String(error),
          hint: "the app does not create buckets - make sure it exists and the MINIO_* settings are correct",
        });
        throw error;
      }
    },

    async uploadBase64(base64Data: string, folder: string = "images"): Promise<string> {
      const buffer = Buffer.from(base64Data, "base64");
      const hash = crypto.createHash("md5").update(buffer).digest("hex");
      const filename = `${folder}/${hash}.webp`;
      await getClient().write(filename, buffer, { type: "image/webp" });
      logger.debug("File uploaded", { filename, folder, size: buffer.length });
      return filename;
    },

    async uploadBuffer(buffer: Buffer, filename: string, contentType: string = "application/octet-stream"): Promise<string> {
      await getClient().write(filename, buffer, { type: contentType });
      logger.debug("Buffer uploaded", { filename, contentType, size: buffer.length });
      return filename;
    },

    async getFile(filename: string): Promise<Buffer> {
      logger.debug("Fetching file", { filename });
      const content = Buffer.from(await getClient().file(filename).arrayBuffer());
      logger.debug("File fetched", { filename, size: content.length });
      return content;
    },

    async deleteFile(filename: string): Promise<void> {
      await getClient().delete(filename);
      logger.debug("File deleted", { filename });
    },

    getFileUrl(filename: string): string {
      return `/statics/${filename}`;
    },

    async isAvailable(): Promise<boolean> {
      if (isConnected) return true;
      try {
        await this.ensureBucket();
        return true;
      } catch {
        return false;
      }
    },

    getStatus(): { connected: boolean; bucket: string } {
      return {
        connected: isConnected,
        bucket,
      };
    },
  };
}

let sharedClient: StorageClient | null = null;

function getSharedClient(): StorageClient {
  sharedClient ??= createDefaultClient();
  return sharedClient;
}

export const storage = createStorage(getSharedClient, BUCKET_NAME);

// Initialize on startup (non-blocking); skipped under test so unit tests never touch the network
if (process.env.NODE_ENV !== "test") {
  storage.ensureBucket().catch(() => {
    logger.warn("⚠️ Storage unavailable at startup - will retry on first use", {
      bucket: BUCKET_NAME,
    });
  });
}
