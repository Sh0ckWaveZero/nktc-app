import { t } from "elysia";

export const AuditLogModel = {
	searchQuery: t.Object({
		skip: t.Optional(t.Integer({ minimum: 0 })),
		take: t.Optional(t.Integer({ minimum: 1, maximum: 100 })),
		/** ชื่อหรือรหัสที่อยู่ในรายละเอียด */
		q: t.Optional(t.String({ maxLength: 100 })),
		/** ชื่อหรือชื่อผู้ใช้ของคนที่ทำรายการ */
		actor: t.Optional(t.String({ maxLength: 100 })),
		type: t.Optional(t.Union([t.Literal("login"), t.Literal("other")])),
		/** วันตามเวลาไทย รูปแบบ YYYY-MM-DD */
		date: t.Optional(t.String({ pattern: "^\\d{4}-\\d{2}-\\d{2}$" })),
	}),
} as const;
