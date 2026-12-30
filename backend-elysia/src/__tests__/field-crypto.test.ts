import * as crypto from "crypto";
import { describe, expect, it } from "bun:test";
import { decryptField, encryptField, isEncryptedField } from "@/libs/field-crypto";

const TEST_KEY = crypto.randomBytes(32).toString("base64");

describe("field-crypto (AES-256-GCM)", () => {
  it("encrypts and decrypts UTF-8 Thai sensitive fields accurately", () => {
    const plaintext = "1234567890123-สมชาย";
    const encrypted = encryptField(plaintext, TEST_KEY);

    expect(encrypted).not.toBe(plaintext);
    expect(isEncryptedField(encrypted)).toBe(true);
    expect(decryptField(encrypted, TEST_KEY)).toBe(plaintext);
  });

  it("produces unique ciphertexts for identical plaintexts (random IV)", () => {
    const first = encryptField("O", TEST_KEY);
    const second = encryptField("O", TEST_KEY);
    expect(first).not.toBe(second);
    expect(decryptField(first, TEST_KEY)).toBe("O");
    expect(decryptField(second, TEST_KEY)).toBe("O");
  });

  it("passes through legacy plaintext untouched on decrypt", () => {
    expect(decryptField("1234567890123", TEST_KEY)).toBe("1234567890123");
  });

  it("rejects tampered ciphertext or wrong key", () => {
    const encrypted = encryptField("secret-data", TEST_KEY);
    const wrongKey = crypto.randomBytes(32).toString("hex");
    expect(() => decryptField(encrypted, wrongKey)).toThrow();
    const parts = encrypted.split(":");
    const cipherBytes = Buffer.from(parts[4], "base64url");
    cipherBytes[0] ^= 0xff;
    parts[4] = cipherBytes.toString("base64url");
    const tampered = parts.join(":");
    expect(() => decryptField(tampered, TEST_KEY)).toThrow();
  });
});
