import * as crypto from "crypto";
import { afterEach, describe, expect, it } from "bun:test";
import { decryptIdCard, encryptIdCard, maskIdCard } from "@/libs/id-card";
import { isEncryptedField } from "@/libs/field-crypto";

const TEST_KEY = crypto.randomBytes(32).toString("base64");
const ORIGINAL_KEY = process.env.DATA_ENCRYPTION_KEY;

afterEach(() => {
	if (ORIGINAL_KEY === undefined) {
		delete process.env.DATA_ENCRYPTION_KEY;
	} else {
		process.env.DATA_ENCRYPTION_KEY = ORIGINAL_KEY;
	}
});

describe("id-card crypto helper", () => {
	it("leaves plaintext unchanged when DATA_ENCRYPTION_KEY is not configured", () => {
		delete process.env.DATA_ENCRYPTION_KEY;
		expect(encryptIdCard("1234567890123")).toBe("1234567890123");
		expect(encryptIdCard(null)).toBeNull();
		expect(encryptIdCard(undefined)).toBeUndefined();
		expect(decryptIdCard("1234567890123")).toBe("1234567890123");
		expect(maskIdCard("1234567890123")).toBe("x-xxxx-xxxxx-x-23");
		expect(maskIdCard("AB1234567")).toBe("*******67");
		expect(maskIdCard("12")).toBe("**");
	});

	it("encrypts, stays idempotent, decrypts, and masks properly with DATA_ENCRYPTION_KEY", () => {
		process.env.DATA_ENCRYPTION_KEY = TEST_KEY;
		const encrypted = encryptIdCard("1234567890123");

		expect(isEncryptedField(encrypted)).toBe(true);
		expect(encrypted).not.toContain("1234567890123");
		expect(encryptIdCard(encrypted)).toBe(encrypted);
		expect(decryptIdCard(encrypted)).toBe("1234567890123");
		expect(maskIdCard(encrypted)).toBe("x-xxxx-xxxxx-x-23");
		expect(maskIdCard(encryptIdCard("P98765432"))).toBe("*******32");
	});

	it("never leaks ciphertext when masking an encrypted value without a key", () => {
		process.env.DATA_ENCRYPTION_KEY = TEST_KEY;
		const encrypted = encryptIdCard("1234567890123");

		delete process.env.DATA_ENCRYPTION_KEY;
		const masked = maskIdCard(encrypted);
		expect(masked).toBe("x-xxxx-xxxxx-x-xx");
		expect(masked).not.toContain("enc:v1:");
	});
});
