import { beforeEach, describe, expect, it, mock } from "bun:test";
import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { twoFactor } from "better-auth/plugins";
import { createHmac } from "node:crypto";

const auditCreate = mock();
mock.module("@/libs/prisma", () => ({
	prisma: { auditLog: { create: auditCreate }, user: { findUnique: async () => ({ username: "t1" }) } },
}));

const { securityAuditDatabaseHooks, securityAuditHooks } = await import("@/libs/security-audit");

const auth = betterAuth({
	baseURL: "http://localhost:3000",
	secret: "test-secret-minimum-32-characters!!",
	database: memoryAdapter({ user: [], session: [], account: [], verification: [], twoFactor: [] }),
	emailAndPassword: { enabled: true },
	rateLimit: { enabled: false },
	hooks: securityAuditHooks,
	databaseHooks: securityAuditDatabaseHooks,
	plugins: [twoFactor()],
});

const totp = (base32: string) => {
	const bits = [...base32.replace(/=+$/, "")]
		.map((char) => "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(char).toString(2).padStart(5, "0"))
		.join("");
	const key = Buffer.from((bits.match(/.{8}/g) ?? []).map((byte) => Number.parseInt(byte, 2)));
	const counter = Buffer.alloc(8);
	counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000)));
	const digest = createHmac("sha1", key).update(counter).digest();
	const offset = digest[19] & 15;
	return String((digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, "0");
};

let cookies: Record<string, string> = {};
const post = async (path: string, body: Record<string, unknown>) => {
	const res = await auth.handler(
		new Request(`http://localhost:3000/api/auth${path}`, {
			method: "POST",
			headers: {
				"content-type": "application/json",
				origin: "http://localhost:3000",
				"user-agent": "UA",
				"x-real-ip": "10.0.0.1",
				cookie: Object.entries(cookies).map(([name, value]) => `${name}=${value}`).join("; "),
			},
			body: JSON.stringify(body),
		}),
	);
	for (const line of res.headers.getSetCookie()) {
		const [, name, value] = /^([^=]+)=([^;]*)/.exec(line) ?? [];
		if (name) cookies[name] = value;
	}
	return { status: res.status, data: await res.json() };
};
const actions = () => auditCreate.mock.calls.map(([{ data }]) => data.action);

describe("security audit", () => {
	beforeEach(() => {
		cookies = {};
		auditCreate.mockReset();
		auditCreate.mockResolvedValue({});
	});

	it("records MFA changes made through Better Auth, but not failed ones", async () => {
		const password = "password-1234";
		await post("/sign-up/email", { email: "a@example.com", name: "a", password });
		const { data } = (await post("/two-factor/enable", { password })) as { data: { totpURI: string } };
		expect(actions()).toEqual([]);

		const secret = new URL(data.totpURI).searchParams.get("secret")!;
		const code = totp(secret);
		expect((await post("/two-factor/verify-totp", { code })).status).toBe(200);
		expect(actions()).toEqual(["ENABLE_MFA"]);
		expect(auditCreate.mock.calls[0][0].data).toMatchObject({ createdBy: "t1", ipAddr: "10.0.0.1", browser: "UA" });

		expect((await post("/two-factor/generate-backup-codes", { password: "wrong-pass" })).status).toBe(400);
		expect(actions()).toEqual(["ENABLE_MFA"]);

		expect((await post("/two-factor/generate-backup-codes", { password })).status).toBe(200);
		expect((await post("/two-factor/disable", { password })).status).toBe(200);
		expect(actions()).toEqual(["ENABLE_MFA", "GENERATE_BACKUP_CODES", "DISABLE_MFA"]);
	});
});
