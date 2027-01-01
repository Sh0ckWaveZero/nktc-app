import { prisma } from "@/libs/prisma";

export const DEFAULT_INACTIVE_LOCK_DAYS = 30;
export const MIN_INACTIVE_LOCK_DAYS = 7;
export const MAX_INACTIVE_LOCK_DAYS = 365;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export interface AccountSecurityPolicy {
	inactiveLockEnabled: boolean;
	inactiveLockDays: number;
	inactiveLockActivatedAt: Date | null;
}

export type AccountStateCode =
	| "active"
	| "must_change_password"
	| "locked_inactivity"
	| "locked_admin"
	| "suspended";

const DEFAULT_POLICY: AccountSecurityPolicy = {
	inactiveLockEnabled: true,
	inactiveLockDays: DEFAULT_INACTIVE_LOCK_DAYS,
	inactiveLockActivatedAt: null,
};

/** ดึงนโยบายล็อกบัญชีเมื่อไม่ได้ใช้งานจาก system_setting */
export const getAccountSecurityPolicy = async (): Promise<AccountSecurityPolicy> => {
	const setting = await prisma.systemSetting.findFirst({
		where: { key: "system_config" },
		select: {
			inactiveLockEnabled: true,
			inactiveLockDays: true,
			inactiveLockActivatedAt: true,
		},
	});
	if (!setting) {
		return DEFAULT_POLICY;
	}
	return {
		inactiveLockEnabled: setting.inactiveLockEnabled,
		inactiveLockDays: setting.inactiveLockDays,
		inactiveLockActivatedAt: setting.inactiveLockActivatedAt,
	};
};

/** คำนวณจำนวนวันที่ไม่ได้เข้าใช้งาน (คืน null หากยังไม่เคยเข้าใช้งาน) */
export const computeInactiveDays = (lastLoginAt?: Date | null, now: Date = new Date()): number | null => {
	if (!lastLoginAt) return null;
	const diff = now.getTime() - lastLoginAt.getTime();
	return Math.max(0, Math.floor(diff / MS_PER_DAY));
};

/** ตรวจว่าบัญชีไม่ได้เข้าใช้งานเกินเกณฑ์ที่กำหนดหรือไม่ (ใช้ activatedAt เป็นฐานสำหรับบัญชีเก่าที่ยังไม่มี lastLoginAt) */
export const isUserInactivePastLimit = (
	user: { lastLoginAt?: Date | null; createdAt: Date },
	policy: AccountSecurityPolicy,
	now: Date = new Date(),
): boolean => {
	if (!policy.inactiveLockEnabled || policy.inactiveLockDays <= 0) return false;
	const referenceDate = user.lastLoginAt ?? policy.inactiveLockActivatedAt ?? user.createdAt;
	const elapsedMs = now.getTime() - referenceDate.getTime();
	return elapsedMs >= policy.inactiveLockDays * MS_PER_DAY;
};

/** แปลงสถานะบัญชีให้ชัดเจนสำหรับแสดงผลและตรวจสอบสิทธิ์ */
export const resolveAccountState = (user: {
	status?: string | null;
	lockedAt?: Date | null;
	lockedReason?: string | null;
	mustChangePassword?: boolean | null;
}): AccountStateCode => {
	if (user.status?.trim().toLowerCase() === "inactive") return "suspended";
	if (user.lockedAt) {
		return user.lockedReason === "inactivity" ? "locked_inactivity" : "locked_admin";
	}
	if (user.mustChangePassword) return "must_change_password";
	return "active";
};

/** สร้างข้อความแจ้งเตือนภาษาไทยเมื่อบัญชีถูกล็อกหรือระงับ */
export const getLockedAccountMessage = (
	reason: string | null | undefined,
	inactiveLockDays?: number,
): string => {
	if (reason === "inactivity") {
		const daysText = inactiveLockDays ? `เกิน ${inactiveLockDays} วัน` : "เกินกำหนด";
		return `บัญชีนี้ถูกล็อกเนื่องจากไม่ได้เข้าใช้งาน${daysText} กรุณาติดต่อผู้ดูแลระบบเพื่อปลดล็อก`;
	}
	return "บัญชีนี้ถูกล็อกโดยผู้ดูแลระบบ กรุณาติดต่อผู้ดูแลระบบเพื่อปลดล็อก";
};
