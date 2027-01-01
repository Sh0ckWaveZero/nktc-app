import { t, type UnwrapSchema } from "elysia";

const USER_ROLE_UNION = t.Union([
	t.Literal("Admin"),
	t.Literal("Executive"),
	t.Literal("Teacher"),
	t.Literal("Student"),
	t.Literal("Parent"),
	t.Literal("User"),
]);

export const UserModel = {
	createUser: t.Object({
		username: t.String({ minLength: 1, maxLength: 64 }),
		password: t.String({ maxLength: 128 }),
		role: USER_ROLE_UNION,
		email: t.Optional(t.Union([t.String({ maxLength: 128 }), t.Null()])),
		title: t.Optional(t.Union([t.String({ maxLength: 32 }), t.Null()])),
		firstName: t.Optional(t.Union([t.String({ maxLength: 100 }), t.Null()])),
		lastName: t.Optional(t.Union([t.String({ maxLength: 100 }), t.Null()])),
	}),
	updateUser: t.Object({
		role: t.Optional(USER_ROLE_UNION),
		status: t.Optional(t.Union([t.Literal("active"), t.Literal("inactive")])),
		email: t.Optional(t.Union([t.String({ maxLength: 128 }), t.Null()])),
		title: t.Optional(t.Union([t.String({ maxLength: 32 }), t.Null()])),
		firstName: t.Optional(t.Union([t.String({ maxLength: 100 }), t.Null()])),
		lastName: t.Optional(t.Union([t.String({ maxLength: 100 }), t.Null()])),
	}),
	updatePassword: t.Object({
		currentPassword: t.String(),
		newPassword: t.String(),
		confirmPassword: t.String(),
	}),
	updatePasswordById: t.Object({
		newPassword: t.String({ maxLength: 128 }),
		confirmPassword: t.Optional(t.String({ maxLength: 128 })),
	}),
	lockUser: t.Object({
		reason: t.Optional(t.String({ maxLength: 200 })),
	}),
	unlockUser: t.Object({
		requirePasswordChange: t.Optional(t.Boolean()),
	}),
	securityPolicy: t.Object({
		inactiveLockEnabled: t.Boolean(),
		inactiveLockDays: t.Integer({ minimum: 7, maximum: 365 }),
	}),
	auditLogsQuery: t.Object({
		skip: t.Optional(t.String()),
		take: t.Optional(t.String()),
		/** ชื่อหรือรหัสที่อยู่ในรายละเอียด */
		q: t.Optional(t.String({ maxLength: 100 })),
		type: t.Optional(t.Union([t.Literal("login"), t.Literal("other")])),
		/** วันตามเวลาไทย รูปแบบ YYYY-MM-DD */
		date: t.Optional(t.String({ pattern: "^\\d{4}-\\d{2}-\\d{2}$" })),
	}),
} as const;

export type UserModel = {
	[k in keyof typeof UserModel]: UnwrapSchema<typeof UserModel[k]>;
};