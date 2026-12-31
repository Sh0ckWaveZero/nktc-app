import { Elysia, t } from "elysia";
import { authGuard, requireAdmin, requireUser } from "@/middleware/auth";
import { DEFAULT_PERMISSIONS } from "./registry";
import { PermissionService } from "./service";

export const permissions = new Elysia({ prefix: "/permissions" })
	.use(authGuard)
	.guard({ detail: { tags: ["Permissions"], security: [{ BearerAuth: [] }] } }, (app) =>
		app
			.get("/", async ({ user }) => {
				const { roles: role } = requireUser(user);
				return { role, permissions: await PermissionService.getFor(role) };
			}, {
				detail: { summary: "Get what the current user's role may do" },
			})
			.get("/roles", async ({ user }) => {
				requireAdmin(user);
				const [roles, counts] = await Promise.all([
					PermissionService.getAll(),
					PermissionService.getRoleCounts(),
				]);
				return { roles, counts, defaults: DEFAULT_PERMISSIONS };
			}, {
				detail: { summary: "Get what every role may do (Admin only)" },
			})
			.put(
				"/roles",
				async ({ body, user }) => {
					const admin = requireAdmin(user);
					const [roles, counts] = await Promise.all([
						PermissionService.update(body.roles, admin.username),
						PermissionService.getRoleCounts(),
					]);
					return { roles, counts, defaults: DEFAULT_PERMISSIONS };
				},
				{
					body: t.Object({ roles: t.Record(t.String(), t.Record(t.String(), t.Boolean())) }),
					detail: { summary: "Update what the roles may do (Admin only)" },
				},
			),
	);
