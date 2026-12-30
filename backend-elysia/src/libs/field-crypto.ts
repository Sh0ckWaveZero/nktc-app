import * as crypto from "crypto";

const ENVELOPE_PREFIX = "enc:v1:";
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;
const KEY_LENGTH = 32;

const decodeKey = (rawKey: string): Buffer => {
  const trimmed = rawKey.trim();
  if (/^[0-9a-fA-F]{64}$/.test(trimmed)) {
    return Buffer.from(trimmed, "hex");
  }
  const decoded = Buffer.from(trimmed, "base64");
  if (decoded.length === KEY_LENGTH) {
    return decoded;
  }
  throw new Error("DATA_ENCRYPTION_KEY must be a 32-byte base64 string or 64-character hex string");
};

const getEncryptionKey = (overrideKey?: string): Buffer => {
  const raw = overrideKey ?? process.env.DATA_ENCRYPTION_KEY;
  if (!raw) {
    throw new Error("DATA_ENCRYPTION_KEY environment variable is required for field-level encryption");
  }
  return decodeKey(raw);
};

export const isEncryptedField = (value?: string | null): boolean =>
  typeof value === "string" && value.startsWith(ENVELOPE_PREFIX);

/** เข้ารหัสฟิลด์ข้อมูลอ่อนไหวด้วย AES-256-GCM (รูปแบบ enc:v1:<iv>:<tag>:<ciphertext>) */
export const encryptField = (plaintext: string, overrideKey?: string): string => {
  if (isEncryptedField(plaintext)) return plaintext;
  const key = getEncryptionKey(overrideKey);
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv, { authTagLength: AUTH_TAG_LENGTH });
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${ENVELOPE_PREFIX}${iv.toString("base64url")}:${authTag.toString("base64url")}:${encrypted.toString("base64url")}`;
};

/** ถอดรหัสฟิลด์ที่เข้ารหัสด้วย encryptField หากเป็นข้อมูลเก่าแบบ plaintext จะคืนค่าเดิม */
export const decryptField = (value: string, overrideKey?: string): string => {
  if (!isEncryptedField(value)) return value;
  const parts = value.slice(ENVELOPE_PREFIX.length).split(":");
  if (parts.length !== 3) {
    throw new Error("Malformed encrypted field envelope");
  }
  const [ivB64, tagB64, cipherB64] = parts;
  const authTag = Buffer.from(tagB64, "base64url");
  if (authTag.length !== AUTH_TAG_LENGTH) {
    throw new Error("Invalid GCM authentication tag length");
  }
  const key = getEncryptionKey(overrideKey);
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(ivB64, "base64url"), {
    authTagLength: AUTH_TAG_LENGTH,
  });
  decipher.setAuthTag(authTag);
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(cipherB64, "base64url")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
};
