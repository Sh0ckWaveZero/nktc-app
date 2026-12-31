import { decryptField, encryptField, isEncryptedField } from "./field-crypto";

const MASKED_PLACEHOLDER = "x-xxxx-xxxxx-x-xx";

const hasEncryptionKey = (): boolean => Boolean(process.env.DATA_ENCRYPTION_KEY?.trim());

/** เข้ารหัสเลขบัตรประชาชนด้วย AES-256-GCM เมื่อตั้งค่า DATA_ENCRYPTION_KEY (รองรับข้อมูลเดิมและ idempotent) */
export function encryptIdCard(value: string): string;
export function encryptIdCard(value: string | null): string | null;
export function encryptIdCard(value: undefined): undefined;
export function encryptIdCard(value: string | null | undefined): string | null | undefined;
export function encryptIdCard(value: string | null | undefined): string | null | undefined {
	if (value === undefined) return undefined;
	if (value === null || value === "") return value;
	if (isEncryptedField(value) || !hasEncryptionKey()) return value;
	return encryptField(value);
}

/** ถอดรหัสเลขบัตรประชาชนที่เข้ารหัสแบบ enc:v1:... หากเป็น plaintext เดิมจะคืนค่าเดิม */
export function decryptIdCard(value: string): string;
export function decryptIdCard(value: string | null | undefined): string | null;
export function decryptIdCard(value: string | null | undefined): string | null {
	if (!value) return value ?? null;
	if (!isEncryptedField(value)) return value;
	return decryptField(value);
}

/** ปิดบังเลขบัตรประชาชน (ถอดรหัสก่อนปิดบัง และไม่คืนค่า ciphertext หากขาดกุญแจ) */
export const maskIdCard = (value?: string | null): string | null => {
	if (!value) return value ?? null;
	if (isEncryptedField(value) && !hasEncryptionKey()) {
		return MASKED_PLACEHOLDER;
	}
	const plaintext = decryptIdCard(value);
	if (!plaintext) return null;
	const digits = plaintext.replace(/\D/g, "");
	if (digits.length === 13) {
		return `x-xxxx-xxxxx-x-${digits.slice(-2)}`;
	}
	return plaintext.length > 2 ? `${"*".repeat(Math.min(plaintext.length - 2, 10))}${plaintext.slice(-2)}` : "**";
};
