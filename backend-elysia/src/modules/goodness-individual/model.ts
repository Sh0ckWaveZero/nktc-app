import { t, type UnwrapSchema } from "elysia";

// จำกัดขนาดหน้าของ summary เพื่อให้ payload มีขอบเขต (ตรงกับ pageSize ที่มากที่สุดใน UI)
const MAX_SUMMARY_PAGE_SIZE = 100;

export const GoodnessModel = {
	goodnessBody: t.Object({
		studentId: t.String(),
		studentKey: t.String(),
		classroomId: t.String(),
		goodnessScore: t.Number(),
		goodnessDetail: t.Optional(t.String()),
		image: t.Optional(t.String()),
		goodDate: t.Optional(t.String()),
	}),
	queryBody: t.Object({
		skip: t.Optional(t.String()),
		take: t.Optional(t.String()),
	}),
	searchBody: t.Object({
		classroomId: t.Optional(t.String()),
		studentId: t.Optional(t.String()),
		fullName: t.Optional(t.String()),
		goodDate: t.Optional(t.String()),
		startDate: t.Optional(t.String()),
		endDate: t.Optional(t.String()),
		skip: t.Optional(t.Number()),
		take: t.Optional(t.Number()),
	}),
	summaryBody: t.Object({
		classroomId: t.Optional(t.String()),
		startDate: t.Optional(t.String()),
		endDate: t.Optional(t.String()),
		skip: t.Optional(t.Integer({ minimum: 0 })),
		take: t.Optional(t.Integer({ minimum: 1, maximum: MAX_SUMMARY_PAGE_SIZE })),
	}),
} as const;

export type GoodnessModel = {
	[k in keyof typeof GoodnessModel]: UnwrapSchema<typeof GoodnessModel[k]>;
};