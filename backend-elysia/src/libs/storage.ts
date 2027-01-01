import "dotenv/config";
import fs from "fs";
import * as crypto from "crypto";
import { S3Client } from "bun";
import { logger } from "../infrastructure/logging/index.ts";

const BUCKET_NAME = process.env.MINIO_BUCKET_NAME || process.env.STORAGE_BUCKET || process.env.MINIO_BUCKET || "nktc-uploads";

let storageClient: S3Client | null = null;
let isConnected = false;

function getClient(): S3Client {
  if (!storageClient) {
    let host = process.env.MINIO_ENDPOINT || process.env.STORAGE_ENDPOINT || "localhost";

    // If endpoint is a Docker service hostname ('silo', or legacy 'minio') but app is running outside Docker, fallback to localhost
    if ((host === "silo" || host === "minio") && !fs.existsSync("/.dockerenv") && !process.env.DOCKER_CONTAINER) {
      host = "localhost";
    }

    const port = parseInt(process.env.MINIO_PORT || process.env.STORAGE_PORT || "9000");
    const useSSL = (process.env.MINIO_USE_SSL || process.env.STORAGE_USE_SSL) === "true";
    const configuredAccessKey =
      process.env.MINIO_ACCESS_KEY || process.env.MINIO_ROOT_USER || process.env.STORAGE_ACCESS_KEY;
    const configuredSecretKey =
      process.env.MINIO_SECRET_KEY || process.env.MINIO_ROOT_PASSWORD || process.env.STORAGE_SECRET_KEY;

    if (process.env.NODE_ENV === "production" && (!configuredAccessKey || !configuredSecretKey)) {
      throw new Error("Object storage credentials (MINIO_ACCESS_KEY/MINIO_SECRET_KEY) are required in production");
    }

    const accessKeyId = configuredAccessKey || "minioadmin";
    const secretAccessKey = configuredSecretKey || "minioadmin";
    const region = process.env.MINIO_REGION || process.env.STORAGE_REGION || "us-east-1";

    logger.info("📀 Initializing storage client", {
      useSSL,
      bucket: BUCKET_NAME,
    });

    storageClient = new S3Client({
      endpoint: `${useSSL ? "https" : "http"}://${host}:${port}`,
      region,
      bucket: BUCKET_NAME,
      accessKeyId,
      secretAccessKey,
    });
  }
  return storageClient;
}

export const storage = {
  bucket: BUCKET_NAME,

  /**
   * Verifies the bucket is reachable. The bucket itself is created by the
   * silo-init container (scripts/silo-init.sh), not by the app.
   */
  async ensureBucket(): Promise<void> {
    try {
      await getClient().list({ maxKeys: 1 });
      isConnected = true;
      logger.info(`✅ Storage connected to bucket "${BUCKET_NAME}"`, {
        bucket: BUCKET_NAME,
        status: "connected",
      });
    } catch (error) {
      isConnected = false;
      logger.error("❌ Failed to reach bucket", {
        bucket: BUCKET_NAME,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  },

  async uploadBase64(
    base64Data: string,
    folder: string = "images"
  ): Promise<string> {
    const buffer = Buffer.from(base64Data, "base64");
    const hash = crypto.createHash("md5").update(buffer).digest("hex");
    const filename = `${folder}/${hash}.webp`;

    await getClient().write(filename, buffer, { type: "image/webp" });

    logger.debug("File uploaded", { filename, folder, size: buffer.length });

    return filename;
  },

  async uploadBuffer(
    buffer: Buffer,
    filename: string,
    contentType: string = "application/octet-stream"
  ): Promise<string> {
    await getClient().write(filename, buffer, { type: contentType });

    logger.debug("Buffer uploaded", { filename, contentType, size: buffer.length });

    return filename;
  },

  async getFile(filename: string): Promise<Buffer> {
    logger.debug("Fetching file", { filename });
    try {
      const buffer = Buffer.from(await getClient().file(filename).arrayBuffer());
      logger.debug("File fetched", { filename, size: buffer.length });
      return buffer;
    } catch (error) {
      logger.error("Failed to fetch file", {
        filename,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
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
      bucket: BUCKET_NAME,
    };
  },
};

// Initialize on startup (non-blocking)
storage.ensureBucket().catch(() => {
  logger.warn("⚠️ Storage unavailable at startup - will retry on first use", {
    bucket: BUCKET_NAME,
  });
});
