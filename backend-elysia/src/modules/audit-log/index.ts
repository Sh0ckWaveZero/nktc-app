import { Elysia } from "elysia";
import { AuditLogService } from "./service";
import { AuditLogModel } from "./model";
import { authGuard, requireAdmin, requireSelf } from "@/middleware/auth";

export const auditLog = new Elysia({ prefix: "/audit-log" })
	.use(authGuard)
	.guard({
		detail: {
			tags: ["Audit-Logs"],
			security: [{ BearerAuth: [] }],
		},
	}, (app) =>
		app.get("/", async ({ query: { skip, take, ...filter }, user }) => {
			requireAdmin(user);
			return AuditLogService.getAll(skip, take, filter);
		}, {
			query: AuditLogModel.searchQuery,
			detail: {
				summary: "Get audit logs of every user (Admin only)",
			},
		})
		.get("/:username", async ({ params: { username }, user }) => {
			return AuditLogService.listByOwner(requireSelf(user, username));
		}, {
			detail: {
				summary: "Get the current user's own audit logs",
			},
		}),
	);