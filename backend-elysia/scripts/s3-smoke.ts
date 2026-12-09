// Smoke test: round-trips a small object through the storage wrapper against the
// S3/MinIO server configured by MINIO_* (or STORAGE_*) env vars.
// Usage (from backend-elysia): bun run s3:smoke
import { randomUUID } from "crypto";
import { storage } from "../src/libs/storage";

const PAYLOAD = Buffer.from("storage smoke test");
const KEY = `_smoke/${randomUUID()}.bin`;

function fail(message: string): never {
  console.error(`❌ ${message}`);
  process.exit(1);
}

console.log(`Storage smoke test — bucket "${storage.bucket}"`);

try {
  await storage.ensureBucket();
  console.log("✅ bucket reachable");

  await storage.uploadBuffer(PAYLOAD, KEY, "application/octet-stream");
  console.log("✅ write");

  const downloaded = await storage.getFile(KEY);
  if (!downloaded.equals(PAYLOAD)) fail("downloaded bytes differ from the uploaded payload");
  console.log(`✅ read (${downloaded.length} bytes)`);

  await storage.deleteFile(KEY);
  console.log("✅ delete");

  let isStillReadable = false;
  try {
    await storage.getFile(KEY);
    isStillReadable = true;
  } catch {
    // expected: the object is gone
  }
  if (isStillReadable) fail("object is still readable after delete");
  console.log("✅ object gone after delete");
} catch (error) {
  fail(`storage smoke test failed: ${error instanceof Error ? error.message : String(error)}`);
}

console.log("✅ storage smoke test passed");
