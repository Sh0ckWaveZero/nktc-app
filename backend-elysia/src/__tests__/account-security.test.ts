import { describe, expect, it, mock } from "bun:test";

const mockPrisma = {
	systemSetting: { findFirst: mock(async () => null) },
};

mock.module("@/libs/prisma", () => ({
	prisma: mockPrisma,
	unscopedPrisma: mockPrisma,
}));

const {
	computeInactiveDays,
	getLockedAccountMessage,
	isUserInactivePastLimit,
	resolveAccountState,
} = await import("@/libs/account-security");

const DAY_MS = 24 * 60 * 60 * 1000;

describe("account-security helpers", () => {
	const now = new Date("2026-12-31T00:00:00.000Z");

	it("computes inactive days accurately and returns null without lastLoginAt", () => {
		expect(computeInactiveDays(null, now)).toBeNull();
		expect(computeInactiveDays(undefined, now)).toBeNull();
		expect(computeInactiveDays(new Date(now.getTime() - 10 * DAY_MS), now)).toBe(10);
		expect(computeInactiveDays(new Date(now.getTime() + DAY_MS), now)).toBe(0);
	});

	it("locks only when enabled and elapsed time reaches threshold", () => {
		const activatedAt = new Date(now.getTime() - 10 * DAY_MS);
		const policy = { inactiveLockEnabled: true, inactiveLockDays: 30, inactiveLockActivatedAt: activatedAt };

		// Legacy account without lastLoginAt uses activatedAt baseline (no mass lockout)
		expect(
			isUserInactivePastLimit(
				{ lastLoginAt: null, createdAt: new Date(now.getTime() - 200 * DAY_MS) },
				policy,
				now,
			),
		).toBe(false);

		// Account inactive for 30 days since lastLoginAt gets locked
		expect(
			isUserInactivePastLimit(
				{ lastLoginAt: new Date(now.getTime() - 30 * DAY_MS), createdAt: new Date(now.getTime() - 200 * DAY_MS) },
				policy,
				now,
			),
		).toBe(true);

		// Disabled policy never locks
		expect(
			isUserInactivePastLimit(
				{ lastLoginAt: new Date(now.getTime() - 200 * DAY_MS), createdAt: new Date(now.getTime() - 200 * DAY_MS) },
				{ ...policy, inactiveLockEnabled: false },
				now,
			),
		).toBe(false);
	});

	it("resolves account state priority clearly", () => {
		expect(resolveAccountState({ status: "inactive", lockedAt: now, mustChangePassword: true })).toBe("suspended");
		expect(resolveAccountState({ status: "active", lockedAt: now, lockedReason: "inactivity" })).toBe("locked_inactivity");
		expect(resolveAccountState({ status: "active", lockedAt: now, lockedReason: "admin" })).toBe("locked_admin");
		expect(resolveAccountState({ status: "active", mustChangePassword: true })).toBe("must_change_password");
		expect(resolveAccountState({ status: "active" })).toBe("active");
	});

	it("returns clear Thai messages directing users to contact admin", () => {
		expect(getLockedAccountMessage("inactivity", 30)).toContain("30 วัน");
		expect(getLockedAccountMessage("inactivity", 30)).toContain("ติดต่อผู้ดูแลระบบ");
		expect(getLockedAccountMessage("admin")).toContain("ติดต่อผู้ดูแลระบบ");
	});
});
