import type { BetterAuthOptions } from "better-auth";
import { createAuthMiddleware, getSessionFromCtx } from "better-auth/api";

import { createLogger } from "@/infrastructure/logging";
import { prisma } from "@/libs/prisma";
import { extractIp } from "@/middleware/rate-limiter";

const log = createLogger("security-audit");

/** Better Auth ถูก mount แยกจาก route ของ Elysia จึงไม่ผ่าน activityLog และต้องบันทึกจาก hook ของมันเอง */
const PATH_ACTIONS: Record<string, string> = {
	"/passkey/verify-registration": "ADD_PASSKEY",
	"/passkey/delete-passkey": "DELETE_PASSKEY",
	"/passkey/update-passkey": "UPDATE_PASSKEY",
	"/two-factor/generate-backup-codes": "GENERATE_BACKUP_CODES",
};

export const writeSecurityAudit = async (
	action: string,
	userId: string,
	headers?: Headers | null,
): Promise<void> => {
	try {
		const user = await prisma.user.findUnique({ where: { id: userId }, select: { username: true } });
		await prisma.auditLog.create({
			data: {
				action,
				model: "AuthUser",
				recordId: userId,
				ipAddr: extractIp(Object.fromEntries(headers?.entries() ?? [])),
				browser: headers?.get("user-agent") ?? null,
				createdBy: user?.username ?? userId,
			},
		});
	} catch (error) {
		log.error("[security-audit] failed to write activity", { action, userId, error });
	}
};

export const securityAuditHooks: BetterAuthOptions["hooks"] = {
	after: createAuthMiddleware(async (ctx) => {
		const action = PATH_ACTIONS[ctx.path];
		if (!action || ctx.context.returned instanceof Error) return;
		const session = await getSessionFromCtx(ctx);
		if (session) await writeSecurityAudit(action, session.user.id, ctx.headers);
	}),
};

export const securityAuditDatabaseHooks: BetterAuthOptions["databaseHooks"] = {
	user: {
		update: {
			// verify-totp แก้ผู้ใช้เฉพาะตอนเปิด MFA การยืนยันรหัสตอนเข้าสู่ระบบไม่ผ่านตรงนี้
			after: async (user, ctx) => {
				if (ctx?.path === "/two-factor/verify-totp") await writeSecurityAudit("ENABLE_MFA", user.id, ctx.headers);
				if (ctx?.path === "/two-factor/disable") await writeSecurityAudit("DISABLE_MFA", user.id, ctx.headers);
			},
		},
	},
	account: {
		update: {
			after: async (account, ctx) => {
				if (ctx?.path === "/change-password") await writeSecurityAudit("CHANGE_PASSWORD", account.userId, ctx.headers);
			},
		},
	},
};
