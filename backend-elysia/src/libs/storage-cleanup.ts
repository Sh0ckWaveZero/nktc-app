import { storage } from "@/libs/storage";
import { createLogger } from "@/infrastructure/logging";

const log = createLogger();

/** แปลง URL /statics/... หรือ object key ให้อยู่ในรูป key สำหรับลบจาก object storage */
export const extractStorageKey = (value?: string | null): string | null => {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith("data:")) return null;

  let path = trimmed;
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      path = new URL(trimmed).pathname;
    } catch {
      return null;
    }
  }

  const normalized = path.replace(/^\/+/, "");
  if (!normalized.startsWith("statics/")) return null;
  const key = normalized.slice("statics/".length);
  if (!key || key.includes("..")) return null;
  return key;
};

/** ลบไฟล์หลายรายการแบบ best-effort เพื่อไม่ให้การลบข้อมูลในฐานข้อมูลล้มหากไฟล์ไม่อยู่แล้ว */
export const deleteStorageObjectsBestEffort = async (
  rawUrls: Array<string | null | undefined>,
): Promise<void> => {
  const keys = [...new Set(rawUrls.map(extractStorageKey).filter((key): key is string => Boolean(key)))];
  if (keys.length === 0) return;

  await Promise.allSettled(
    keys.map(async (key) => {
      try {
        await storage.deleteFile(key);
      } catch (error) {
        log.warn("[storage-cleanup] failed to delete object", { key, error });
      }
    }),
  );
};
