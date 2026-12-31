import { Elysia, t } from "elysia";
import { UserService } from "./service";
import { AuditLogService } from "@/modules/audit-log/service";
import { UserModel } from "./model";
import { authGuard, requireSelf, requireUser } from "@/middleware/auth";
import { extractAuditClient, writeAuditLogBestEffort } from "@/libs/audit-log";
import { PermissionService } from "@/modules/permissions/service";

export const users = new Elysia({ prefix: "/users" })
	.use(authGuard)
	.guard({
		detail: {
			tags: ["Users"],
			security: [{ BearerAuth: [] }],
		},
	}, (app) =>
		app
			.get(
				"/",
				({ query }) =>
					UserService.listUsers(query.q ?? "", query.skip ?? 0, query.take ?? 25, {
						role: query.role,
						status: query.status,
						security: query.security,
					}),
				{
					query: t.Object({
						q: t.Optional(t.String({ maxLength: 100 })),
						role: t.Optional(
							t.Union([
								t.Literal("Admin"),
								t.Literal("Executive"),
								t.Literal("Teacher"),
								t.Literal("Student"),
								t.Literal("Parent"),
								t.Literal("User"),
							]),
						),
						status: t.Optional(
							t.Union([
								t.Literal("active"),
								t.Literal("inactive"),
								t.Literal("locked"),
								t.Literal("must_change_password"),
							]),
						),
						security: t.Optional(t.Union([t.Literal("mfa"), t.Literal("no_mfa"), t.Literal("passkey")])),
						skip: t.Optional(t.Integer({ minimum: 0, maximum: 10000000 })),
						take: t.Optional(t.Integer({ minimum: 1, maximum: 100 })),
					}),
					detail: { summary: "List user accounts" },
				},
			)
			.post(
				"/",
				async ({ body, user, set, headers }) => {
					const payload = requireUser(user);
					const created = await UserService.createUser(body, payload.username, extractAuditClient(headers));
					set.status = 201;
					return created;
				},
				{
					body: UserModel.createUser,
					detail: { summary: "Create user account" },
				},
			)
			.patch(
				"/:id",
				async ({ params: { id }, body, user, headers }) => {
					const payload = requireUser(user);
					return UserService.updateUser(
						id,
						body,
						{ id: payload.sub, username: payload.username },
						extractAuditClient(headers),
					);
				},
				{
					body: UserModel.updateUser,
					detail: { summary: "Update user role, profile, or status" },
				},
			)
			.get("/me", async ({ user }) => {
				return UserService.getUserById((user as any).sub);
			}, {
				detail: {
					summary: "Get current user profile",
				},
			})
			.get("/security-policy", async () => {
				return UserService.getSecurityPolicy();
			}, {
				detail: {
					summary: "Get inactive account auto-lock policy",
				},
			})
			.put(
				"/security-policy",
				async ({ body, user, headers }) => {
					const payload = requireUser(user);
					return UserService.updateSecurityPolicy(
						body,
						{ id: payload.sub, username: payload.username },
						extractAuditClient(headers),
					);
				},
				{
					body: UserModel.securityPolicy,
					detail: {
						summary: "Update inactive account auto-lock policy (Admin only)",
					},
				},
			)
			.get("/:id", async ({ params: { id }, user, headers }) => {
				const payload = requireUser(user);
				const canReadAccounts = await PermissionService.may(payload.roles, "accounts.read");
				const target = await UserService.getUserByIdentifier(id, {
					requesterId: payload.sub,
					canReadAccounts,
				});
				if (target.id !== payload.sub) {
					await writeAuditLogBestEffort({
						action: "VIEW_USER_PROFILE",
						model: "User",
						recordId: target.id,
						detail: `เปิดดูข้อมูลผู้ใช้ (${target.username})`,
						createdBy: payload.username,
						...extractAuditClient(headers),
					});
				}
				return target;
			}, {
				detail: {
					summary: "Get user profile by identifier (ID or Username)",
				},
			})
			.put(
				"/update/password",
				async ({ body, user }) => {
					await UserService.updatePassword((user as any).sub, body);
					return { message: "password_update_success" };
				},
				{
					body: UserModel.updatePassword,
					detail: {
						summary: "Update current user password",
					},
				},
			)
			.put(
				"/update/password/:id",
				async ({ params: { id }, body, user, headers }) => {
					const payload = requireUser(user);
					const result = await UserService.updatePasswordByAdmin(
						id,
						body.newPassword,
						payload.username,
						body.confirmPassword,
						extractAuditClient(headers),
					);
					return { message: "password_update_success", ...result };
				},
				{
					body: UserModel.updatePasswordById,
					detail: {
						summary: "Update user password by Admin",
					},
				},
			)
			.get(
				"/:id/security",
				async ({ params: { id } }) => {
					return UserService.getSecurityStatus(id);
				},
				{
					detail: {
						summary: "Get user security status (MFA, passkey, sessions)",
					},
				},
			)
			.post(
				"/:id/reset-mfa",
				async ({ params: { id }, user, headers }) => {
					const payload = requireUser(user);
					const result = await UserService.resetMfa(id, payload.username, extractAuditClient(headers));
					return { message: "mfa_reset_success", ...result };
				},
				{
					detail: {
						summary: "Admin reset user MFA (TOTP) and revoke sessions",
					},
				},
			)
			.post(
				"/:id/reset-passkey",
				async ({ params: { id }, user, headers }) => {
					const payload = requireUser(user);
					const result = await UserService.resetPasskey(id, payload.username, extractAuditClient(headers));
					return { message: "passkey_reset_success", ...result };
				},
				{
					detail: {
						summary: "Admin reset user passkeys and revoke sessions",
					},
				},
			)
			.post(
				"/:id/unlock",
				async ({ params: { id }, body, user, headers }) => {
					const payload = requireUser(user);
					return UserService.unlockUser(
						id,
						{ id: payload.sub, username: payload.username },
						{ requirePasswordChange: body?.requirePasswordChange },
						extractAuditClient(headers),
					);
				},
				{
					body: t.Optional(UserModel.unlockUser),
					detail: {
						summary: "Admin unlock user account",
					},
				},
			)
			.post(
				"/:id/lock",
				async ({ params: { id }, body, user, headers }) => {
					const payload = requireUser(user);
					return UserService.lockUser(
						id,
						{ id: payload.sub, username: payload.username },
						body?.reason,
						extractAuditClient(headers),
					);
				},
				{
					body: t.Optional(UserModel.lockUser),
					detail: {
						summary: "Admin lock user account and revoke sessions",
					},
				},
			)
			.post(
				"/:id/require-password-change",
				async ({ params: { id }, user, headers }) => {
					const payload = requireUser(user);
					return UserService.requirePasswordChange(
						id,
						{ id: payload.sub, username: payload.username },
						extractAuditClient(headers),
					);
				},
				{
					detail: {
						summary: "Admin force user to change password on next login",
					},
				},
			)
			.get(
				"/audit-logs/:username",
				async ({ params: { username }, query, user }) => {
					const owner = requireSelf(user, username);
					const skip = Number(query.skip ?? 0);
					const take = Number(query.take ?? 20);
					return AuditLogService.getByOwner(owner, skip, take, {
						type: query.type,
						date: query.date,
						q: query.q,
					});
				},
				{
					query: UserModel.auditLogsQuery,
					detail: {
						summary: "Get the current user's own audit logs",
					},
				},
			),
	);
