import { Elysia } from "elysia";
import { ForbiddenError, UnauthorizedError } from "@/libs/errors";
import { prisma } from "@/libs/prisma";
import type { JwtPayload } from "@/middleware/auth";

interface Target {
	user: JwtPayload;
	params: Record<string, string>;
	body: Record<string, unknown>;
}

/**
 * public      ไม่ต้องเข้าสู่ระบบ
 * signed-in   ทุกคนที่เข้าสู่ระบบ route ที่ใช้ค่านี้ต้องไม่คืนข้อมูลของคนอื่น หรือเช็กเจ้าของเอง
 * staff       ครูและผู้ดูแลระบบ
 * admin       ผู้ดูแลระบบ
 * ฟังก์ชัน      ผู้ดูแลระบบผ่านเสมอ คนอื่นผ่านเมื่อคืน true
 */
type Rule = "public" | "signed-in" | "staff" | "admin" | ((target: Target) => Promise<boolean>);

const isTeacher = (user: JwtPayload): boolean => user.roles === "Teacher";

const findTeacherId = async (user: JwtPayload): Promise<string | undefined> =>
	isTeacher(user)
		? (await prisma.teacher.findFirst({ where: { userId: user.id }, select: { id: true } }))?.id
		: undefined;

const findOwnStudent = (user: JwtPayload) =>
	prisma.student.findFirst({
		where: { userId: user.id },
		select: { id: true, studentId: true, classroomId: true },
	});

/** ครูดูได้ทุกคน นักเรียนดูได้เฉพาะของตัวเอง ค่าใน path เป็น id หรือรหัสนักเรียนก็ได้ */
const staffOrOwnStudent =
	(param: string) =>
	async ({ user, params }: Target): Promise<boolean> => {
		if (isTeacher(user)) return true;
		const student = await findOwnStudent(user);
		return Boolean(student) && [student?.id, student?.studentId].includes(params[param]);
	};

const staffOrOwnClassroom = async ({ user, params }: Target): Promise<boolean> =>
	isTeacher(user) || (await findOwnStudent(user))?.classroomId === params.id;

const staffOrOwnUser = async ({ user, params }: Target): Promise<boolean> => {
	if (isTeacher(user) || [user.id, user.username].includes(params.id)) return true;
	return (await findOwnStudent(user))?.id === params.id;
};

const ownAccount = async ({ user, params }: Target): Promise<boolean> =>
	Boolean(await prisma.account.findFirst({ where: { id: params.id, userId: user.id }, select: { id: true } }));

const ownTeacherProfile = async ({ user, params }: Target): Promise<boolean> =>
	(await findTeacherId(user)) === params.id;

/** ครูเช็คชื่อในนามของครูคนอื่นไม่ได้ */
const ownCheckIn = async ({ user, body }: Target): Promise<boolean> => {
	const teacherId = await findTeacherId(user);
	return teacherId !== undefined && teacherId === body.teacherId;
};

interface CheckInOwner {
	teacherId: string;
	createdBy: string | null;
	classroomId: string;
}
type FindCheckIn = (id: string) => Promise<CheckInOwner | null>;

const checkInOwner = { teacherId: true, createdBy: true, classroomId: true } as const;
const findReport: FindCheckIn = (id) => prisma.reportCheckIn.findUnique({ where: { id }, select: checkInOwner });
const findActivity: FindCheckIn = (id) =>
	prisma.activityCheckInReport.findUnique({ where: { id }, select: checkInOwner });

const isRecorder = (record: CheckInOwner, teacherId: string): boolean =>
	[record.teacherId, record.createdBy].includes(teacherId);

const recordedCheckIn =
	(find: FindCheckIn) =>
	async ({ user, params }: Target): Promise<boolean> => {
		const teacherId = await findTeacherId(user);
		const record = teacherId ? await find(params.id) : null;
		return Boolean(teacherId && record && isRecorder(record, teacherId));
	};

/** แก้ได้ทั้งคนที่บันทึกและครูที่ปรึกษาของห้องนั้น */
const recordedOrAdvised =
	(find: FindCheckIn) =>
	async ({ user, params }: Target): Promise<boolean> => {
		const teacherId = await findTeacherId(user);
		const record = teacherId ? await find(params.id) : null;
		if (!teacherId || !record) return false;
		if (isRecorder(record, teacherId)) return true;
		const advises = await prisma.teacherOnClassroom.findFirst({
			where: { teacherId, classroomId: record.classroomId },
			select: { id: true },
		});
		return Boolean(advises);
	};

const recordedGoodness = async ({ user, params }: Target): Promise<boolean> =>
	isTeacher(user) &&
	Boolean(await prisma.goodnessIndividual.findFirst({ where: { id: params.id, createdBy: user.id }, select: { id: true } }));

const recordedBadness = async ({ user, params }: Target): Promise<boolean> =>
	isTeacher(user) &&
	Boolean(await prisma.badnessIndividual.findFirst({ where: { id: params.id, createdBy: user.id }, select: { id: true } }));

/** สิทธิ์ของทุก route ใต้ /api route ที่ไม่อยู่ในนี้จะถูกปฏิเสธ มีเทสต์ตรวจว่าครบ */
export const ACCESS_POLICY: Record<string, Rule> = {
	"POST /auth/prepare-better-auth": "public",
	"POST /auth/token-exchange": "public",
	"POST /auth/register": "public",
	"POST /auth/login": "public",
	"POST /auth/refresh": "public",
	"GET /auth/me/appearance": "signed-in",
	"PUT /auth/me/appearance": "signed-in",
	"GET /auth/me": "signed-in",
	"POST /auth/logout": "signed-in",
	"PUT /auth/update/password": "signed-in",

	"GET /users/me": "signed-in",
	"GET /users/:id": staffOrOwnUser,
	"PUT /users/update/password": "signed-in",
	"PUT /users/update/password/:id": "admin",
	"GET /users/:id/security": "admin",
	"POST /users/:id/reset-mfa": "admin",
	"POST /users/:id/reset-passkey": "admin",
	"GET /users/audit-logs/:username": "signed-in",
	"GET /audit-log": "admin",
	"GET /audit-log/:username": "signed-in",

	"GET /accounts": "admin",
	"POST /accounts": "admin",
	"GET /accounts/:id": ownAccount,
	"PATCH /accounts/:id": ownAccount,
	"DELETE /accounts/:id": "admin",

	"GET /teachers": "admin",
	"GET /teachers/stats": "admin",
	"GET /teachers/download-template": "admin",
	"DELETE /teachers/login-days": "admin",
	"POST /teachers/upload": "admin",
	"POST /teachers": "admin",
	"PUT /teachers/:id": "admin",
	"DELETE /teachers/:id": "admin",
	"PUT /teachers/:id/profile": ownTeacherProfile,
	"PUT /teachers/:id/classrooms": "admin",
	"GET /teachers/:id/students": "staff",
	"GET /teachers/:id/classrooms-and-students": "staff",

	"GET /students/list": "staff",
	"GET /students/search": "staff",
	"POST /students/search-with-params": "staff",
	"GET /students/check-id": "staff",
	"GET /students/profile/:id": staffOrOwnStudent("id"),
	"POST /students/profile/:id": "staff",
	"PUT /students/profile/:id": "staff",
	"DELETE /students/:id": "admin",
	"GET /students/trophy-overview/:id": staffOrOwnStudent("id"),
	"GET /students/classroom/:id/teacher": staffOrOwnClassroom,
	"GET /students/download": "staff",
	"POST /students/promote-classroom": "admin",
	"POST /students/graduate-classroom": "admin",
	"DELETE /students/classroom/:id": "admin",
	"GET /students/promote-preview": "admin",
	"GET /students/download-template": "staff",
	"POST /students/upload": "admin",

	"GET /classrooms": "staff",
	"POST /classrooms": "admin",
	"GET /classrooms/:id": "staff",
	"PATCH /classrooms/:id": "admin",
	"GET /classrooms/teacher/:id": "staff",
	"POST /classrooms/search": "staff",
	"DELETE /classrooms/:id": "admin",
	"POST /classrooms/upload": "admin",
	"GET /classrooms/download-template": "admin",
	"GET /departments": "signed-in",
	"GET /departments/download-template": "admin",
	"POST /departments/upload": "admin",
	"GET /departments/:id": "signed-in",
	"POST /departments": "admin",
	"PATCH /departments/:id": "admin",
	"DELETE /departments/:id": "admin",
	"GET /programs": "signed-in",
	"GET /programs/download-template": "admin",
	"POST /programs/upload": "admin",
	"GET /programs/:id": "signed-in",
	"POST /programs": "admin",
	"PATCH /programs/:id": "admin",
	"DELETE /programs/:id": "admin",
	"GET /levels": "signed-in",

	"GET /reportCheckIn/room-entries": "admin",
	"POST /reportCheckIn": ownCheckIn,
	"GET /reportCheckIn/teacher/:teacherId/classroom/:classroomId": "staff",
	"GET /reportCheckIn/teacher/:teacherId/classroom/:classroomId/start-date/:date/daily-report": "staff",
	"GET /reportCheckIn/start-date/:startDate/end-date/:endDate/admin-daily-report": "admin",
	"GET /reportCheckIn/teacher/:teacherId/classroom/:classroomId/summary-report": "staff",
	"PATCH /reportCheckIn/:id/daily-report": recordedOrAdvised(findReport),
	"GET /reportCheckIn/student/:studentId/classroom/:classroomId/start-date/:start/end-date/:end/weekly-report":
		staffOrOwnStudent("studentId"),
	"DELETE /reportCheckIn/:id": recordedCheckIn(findReport),

	"POST /activity-check-in": ownCheckIn,
	"GET /activity-check-in/teacher/:teacherId/classroom/:classroomId": "staff",
	"GET /activity-check-in/teacher/:teacherId/classroom/:classroomId/start-date/:date/daily-report": "staff",
	"GET /activity-check-in/start-date/:startDate/end-date/:endDate/admin-daily-report": "admin",
	"GET /activity-check-in/teacher/:teacherId/classroom/:classroomId/summary-report": "staff",
	"PATCH /activity-check-in/:id/daily-report": recordedOrAdvised(findActivity),
	"DELETE /activity-check-in/:id": recordedCheckIn(findActivity),

	"DELETE /goodness-individual/reset-all": "admin",
	"GET /goodness-individual/:studentId": staffOrOwnStudent("studentId"),
	"POST /goodness-individual": "staff",
	"POST /goodness-individual/group": "staff",
	"POST /goodness-individual/search": "staff",
	"POST /goodness-individual/summary": "signed-in",
	"DELETE /goodness-individual/:id": recordedGoodness,
	"DELETE /badness-individual/reset-all": "admin",
	"GET /badness-individual/:studentId": staffOrOwnStudent("studentId"),
	"POST /badness-individual": "staff",
	"POST /badness-individual/group": "staff",
	"POST /badness-individual/search": "staff",
	"POST /badness-individual/summary": "signed-in",
	"DELETE /badness-individual/:id": recordedBadness,

	"GET /visits/get-visit/all": "staff",
	"GET /visits/report/summary": "admin",
	"GET /visits/teacher/students": "staff",
	"GET /visits/:id": "staff",
	"POST /visits": "staff",
	"POST /visits/sdq-assessments": "staff",
	"PUT /visits/:id": "staff",

	"GET /statistics/term": "admin",
	"GET /statics/*": "signed-in",
	"GET /system-settings/branding": "public",
	"GET /system-settings": "signed-in",
	"PUT /system-settings": "admin",
	"PUT /system-settings/branding": "admin",
};

const findRule = (method: string, route: string): Rule | undefined =>
	ACCESS_POLICY[`${method} ${route.replace(/^\/api(?=\/)/, "").replace(/(.)\/$/, "$1")}`];

const isAllowed = async (rule: Rule, target: Target): Promise<boolean> => {
	const { user } = target;
	if (rule === "signed-in" || user.roles === "Admin") return true;
	if (rule === "staff") return isTeacher(user);
	return typeof rule === "function" && rule(target);
};

/** ต้อง use ก่อน module ทั้งหมด เพื่อให้ตรวจก่อน handler และก่อน activityLog */
export const accessPolicy = new Elysia({ name: "access-policy" }).onBeforeHandle(
	{ as: "global" },
	async (context) => {
		const { request, route, params, body } = context;
		const rule = findRule(request.method, route);
		if (rule === "public") return;
		const user = (context as unknown as { user?: JwtPayload | null }).user;
		if (!user) throw new UnauthorizedError();
		if (!rule) throw new ForbiddenError();
		const target = {
			// auth module ใช้ payload จาก token ซึ่งมีแต่ sub
			user: { ...user, id: user.id ?? user.sub },
			params: (params ?? {}) as Record<string, string>,
			body: (body ?? {}) as Record<string, unknown>,
		};
		if (!(await isAllowed(rule, target))) throw new ForbiddenError();
	},
);
