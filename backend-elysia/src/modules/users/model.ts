import { t, type UnwrapSchema } from "elysia";

export const UserModel = {
	updatePassword: t.Object({
		currentPassword: t.String(),
		newPassword: t.String(),
		confirmPassword: t.String(),
	}),
	updatePasswordById: t.Object({
		newPassword: t.String({ maxLength: 128 }),
		confirmPassword: t.Optional(t.String({ maxLength: 128 })),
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