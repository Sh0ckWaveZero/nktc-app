import { Elysia } from "elysia";
import { ForbiddenError, UnauthorizedError } from "@/libs/errors";
import { prisma } from "@/libs/prisma";
import type { Permission } from "@/modules/permissions/registry";
import { PermissionService } from "@/modules/permissions/service";
import type { JwtPayload } from "@/middleware/auth";

interface Target {
	user: JwtPayload;
	params: Record<string, string>;
	body: Record<string, unknown>;
	/** สิทธิ์ที่ผู้ดูแลระบบให้บทบาทของผู้ใช้ไว้ */
	may: (permission: Permission) => boolean;
}
type Check = (target: Target) => Promise<boolean>;

/**
 * public      ไม่ต้องเข้าสู่ระบบ
 * signed-in   ทุกคนที่เข้าสู่ระบบ route ที่ใช้ค่านี้ต้องไม่คืนข้อมูลของคนอื่น หรือเช็กเจ้าของเอง
 * admin       ผู้ดูแลระบบเท่านั้น ใช้กับการจัดการสิทธิ์ เพื่อไม่ให้ใครเพิ่มสิทธิ์ให้ตัวเอง
 * สิทธิ์         บทบาทที่ได้สิทธิ์นั้น จากหน้าจัดการสิทธิ์
 * ฟังก์ชัน      ผ่านเมื่อคืน true
 */
type Rule = "public" | "signed-in" | "admin" | Permission | Check;

const isTeacher = (user: JwtPayload): boolean => user.roles === "Teacher";

const anyOf =
	(...permissions: Permission[]): Check =>
	async ({ may }) =>
		permissions.some(may);

const both =
	(permission: Permission, check: Check): Check =>
	async (target) =>
		target.may(permission) && check(target);

type Recorded = "attendance" | "activities" | "goodness" | "badness" | "visits";

/** ครูเห็นข้อมูลของนักเรียนที่ตัวเองดูแล บทบาทอื่นต้องได้สิทธิ์ดูของทุกคน */
const seesOthers = ({ user, may }: Target, resource: Recorded): boolean =>
	may(`${resource}.read`) && (isTeacher(user) || may(`${resource}.all`));

const staffRead =
	(resource: Recorded): Check =>
	async (target) =>
		seesOthers(target, resource);

const readAll =
	(resource: Recorded): Check =>
	async ({ may }) =>
		may(`${resource}.read`) && may(`${resource}.all`);

/** ทำกับรายการของตัวเองได้ หรือของทุกคนถ้าได้สิทธิ์นั้น */
const ownOrAll = (permission: Permission, resource: Recorded, isOwn: Check): Check =>
	both(permission, async (target) => target.may(`${resource}.all`) || isOwn(target));

/** รายชื่อห้องและนักเรียนที่หน้าบันทึกและรายงานใช้ร่วมกัน ไม่รวมสิทธิ์ที่นักเรียนใช้ดูของตัวเอง */
const usesSchoolData = async (target: Target): Promise<boolean> =>
	isTeacher(target.user) ||
	(
		[
			"students.read", "students.create", "students.update", "teachers.read", "accounts.read", "classrooms.read",
			"goodness.create", "badness.create", "attendance.all", "activities.all", "goodness.all", "badness.all",
			"visits.all", "statistics.read",
		] as const
	).some(target.may);

const findTeacherId = async (user: JwtPayload): Promise<string | undefined> =>
	isTeacher(user)
		? (await prisma.teacher.findFirst({ where: { userId: user.id }, select: { id: true } }))?.id
		: undefined;

const findOwnStudent = (user: JwtPayload) =>
	prisma.student.findFirst({
		where: { userId: user.id },
		select: { id: true, studentId: true, classroomId: true },
	});

/** ค่าใน path เป็น id หรือรหัสนักเรียนก็ได้ */
const isOwnStudent =
	(param: string): Check =>
	async ({ user, params }) => {
		const student = await findOwnStudent(user);
		return Boolean(student) && [student?.id, student?.studentId].includes(params[param]);
	};

const studentsOrOwn: Check = async (target) => target.may("students.read") || isOwnStudent("id")(target);

const recordsOrOwn = (resource: Recorded, param: string): Check =>
	both(`${resource}.read`, async (target) => seesOthers(target, resource) || isOwnStudent(param)(target));

const schoolOrOwnClassroom: Check = async (target) =>
	(await usesSchoolData(target)) || (await findOwnStudent(target.user))?.classroomId === target.params.id;

const schoolOrOwnUser: Check = async (target) => {
	const { user, params } = target;
	if ((await usesSchoolData(target)) || [user.id, user.username].includes(params.id)) return true;
	return (await findOwnStudent(user))?.id === params.id;
};

const ownAccount = async ({ user, params }: Target): Promise<boolean> =>
	Boolean(await prisma.account.findFirst({ where: { id: params.id, userId: user.id }, select: { id: true } }));

const ownTeacherProfile = async ({ user, params }: Target): Promise<boolean> =>
	(await findTeacherId(user)) === params.id;

/** ครูเช็คชื่อในนามของครูคนอื่นไม่ได้ */
const readAttendanceRoom: Check = async ({ user, params, may }) => {
	if (!may("attendance.read")) return false;
	if (may("attendance.all")) return true;
	const teacherId = await findTeacherId(user);
	return Boolean(teacherId && await prisma.teacherOnClassroom.findFirst({
		where: { teacherId, classroomId: params.classroomId }, select: { id: true },
	}));
};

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
const findReport: FindCheckIn = async (id) => {
	const row = await prisma.reportCheckIn.findUnique({ where: { id }, select: { ...checkInOwner, recordedAs: true } });
	if (row?.recordedAs === "delegate" || row?.recordedAs === "emergency") return { ...row, teacherId: "", createdBy: null };
	return row;
};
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

/** คนที่บันทึก หรือครูที่ปรึกษาของห้องนั้น */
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

const findsStudents = anyOf(
	"students.read", "attendance.create", "activities.create", "goodness.create", "badness.create", "visits.create",
);

const recordedGoodness = async ({ user, params }: Target): Promise<boolean> =>
	Boolean(await prisma.goodnessIndividual.findFirst({ where: { id: params.id, createdBy: user.id }, select: { id: true } }));

const recordedBadness = async ({ user, params }: Target): Promise<boolean> =>
	Boolean(await prisma.badnessIndividual.findFirst({ where: { id: params.id, createdBy: user.id }, select: { id: true } }));

/** ของตัวเอง หรือของทุกคนถ้าได้สิทธิ์นั้น */
const orOwn = (permission: Permission, isOwn: Check): Check => async (target) =>
	target.may(permission) || isOwn(target);

/** สิทธิ์ของทุก route ใต้ /api route ที่ไม่อยู่ในนี้จะถูกปฏิเสธ มีเทสต์ตรวจว่าครบ */
export const ACCESS_POLICY: Record<string, Rule> = {
	"GET /auth/passkey-config": "public",
	"POST /auth/prepare-better-auth": "public",
	"POST /auth/token-exchange": "public",
	"POST /auth/register": "public",
	"POST /auth/login": "public",
	"POST /auth/refresh": "public",
	"GET /auth/me/appearance": "signed-in",
	"PUT /auth/me/appearance": "signed-in",
	"GET /notifications": "signed-in",
	"POST /notifications/read": "signed-in",
	"POST /notifications/subscribe": "signed-in",
	"POST /notifications/unsubscribe": "signed-in",
	"POST /notifications/test": "signed-in",
	"GET /auth/me": "signed-in",
	"POST /auth/logout": "signed-in",
	"PUT /auth/update/password": "signed-in",

	"GET /users": "accounts.read",
	"POST /users": "accounts.create",
	"PATCH /users/:id": "accounts.update",
	"GET /users/me": "signed-in",
	"GET /users/:id": schoolOrOwnUser,
	"PUT /users/update/password": "signed-in",
	"PUT /users/update/password/:id": "accounts.update",
	"GET /users/:id/security": "accounts.read",
	"GET /users/security-policy": "accounts.read",
	"PUT /users/security-policy": "admin",
	"POST /users/:id/reset-mfa": "accounts.update",
	"POST /users/:id/reset-passkey": "accounts.update",
	"POST /users/:id/unlock": "accounts.update",
	"POST /users/:id/lock": "accounts.update",
	"POST /users/:id/require-password-change": "accounts.update",
	"GET /users/audit-logs/:username": "signed-in",
	"GET /permissions": "signed-in",
	"GET /permissions/roles": "admin",
	"PUT /permissions/roles": "admin",
	"GET /audit-log": "history.read",
	"GET /audit-log/:username": "signed-in",

	"GET /accounts": "accounts.read",
	"POST /accounts": "accounts.create",
	"GET /accounts/:id": orOwn("accounts.read", ownAccount),
	"PATCH /accounts/:id": orOwn("accounts.update", ownAccount),
	"DELETE /accounts/:id": "accounts.delete",

	"GET /teachers": "teachers.read",
	"GET /teachers/stats": "teachers.read",
	"GET /teachers/download-template": "teachers.create",
	"DELETE /teachers/login-days": "teachers.update",
	"POST /teachers/upload": "teachers.create",
	"POST /teachers": "teachers.create",
	"PUT /teachers/:id": "teachers.update",
	"DELETE /teachers/:id": "teachers.delete",
	"PUT /teachers/:id/profile": orOwn("teachers.update", ownTeacherProfile),
	"PUT /teachers/:id/classrooms": "teachers.update",
	"GET /teachers/:id/logins": "history.read",
	"GET /teachers/:id/students": usesSchoolData,
	"GET /teachers/:id/classrooms-and-students": usesSchoolData,

	"GET /students/list": findsStudents,
	"GET /students/search": findsStudents,
	"POST /students/search-with-params": findsStudents,
	"GET /students/check-id": anyOf("students.create", "students.update"),
	"GET /students/profile/:id": studentsOrOwn,
	"POST /students/profile/:id": "students.create",
	"PUT /students/profile/:id": "students.update",
	"DELETE /students/:id": "students.delete",
	"GET /students/trophy-overview/:id": studentsOrOwn,
	"GET /students/classroom/:id/teacher": schoolOrOwnClassroom,
	"GET /students/download": "students.read",
	"POST /students/promote-classroom": "classrooms.update",
	"POST /students/graduate-classroom": "classrooms.update",
	"DELETE /students/classroom/:id": "classrooms.delete",
	"GET /students/promote-preview": "classrooms.update",
	"GET /students/download-template": anyOf("students.create", "studentImport.create"),
	"POST /students/upload": "studentImport.create",

	"GET /classrooms": usesSchoolData,
	"POST /classrooms": "classrooms.create",
	"GET /classrooms/:id": usesSchoolData,
	"PATCH /classrooms/:id": "classrooms.update",
	"GET /classrooms/teacher/:id": usesSchoolData,
	"POST /classrooms/search": usesSchoolData,
	"DELETE /classrooms/:id": "classrooms.delete",
	"POST /classrooms/upload": "classrooms.create",
	"GET /classrooms/download-template": "classrooms.create",
	"GET /departments": "signed-in",
	"GET /departments/org-chart": async ({ user }) =>
		user.roles === "Admin" || user.roles === "Executive" || user.roles === "Teacher",
	"PUT /departments/org-chart/executives/:teacherId": "admin",
	"GET /departments/download-template": "departments.create",
	"POST /departments/upload": "departments.create",
	"GET /departments/:id": "signed-in",
	"POST /departments": "departments.create",
	"PATCH /departments/:id": "departments.update",
	"DELETE /departments/:id": "departments.delete",
	"GET /programs": "signed-in",
	"GET /programs/download-template": "programs.create",
	"POST /programs/upload": "programs.create",
	"GET /programs/:id": "signed-in",
	"POST /programs": "programs.create",
	"PATCH /programs/:id": "programs.update",
	"DELETE /programs/:id": "programs.delete",
	"GET /levels": "signed-in",

	"GET /reportCheckIn/room-entries": readAll("attendance"),
	"GET /attendance/leader": "signed-in",
	"POST /attendance/leader/submit": "signed-in",
	"GET /attendance/leader/room": "attendance.create",
	"POST /attendance/leader/assign": "attendance.create",
	"POST /attendance/leader/close": "attendance.create",
	"GET /attendance/tasks": "signed-in",
	"GET /attendance/preview": "attendance.create",
	"GET /attendance/roster": "attendance.create",
	"POST /attendance/assign": "attendance.create",
	"POST /attendance/close": "attendance.create",
	"POST /attendance/grant": "admin",
	"POST /reportCheckIn": both("attendance.create", ownCheckIn),
	"GET /reportCheckIn/teacher/:teacherId/classroom/:classroomId": readAttendanceRoom,
	"GET /reportCheckIn/teacher/:teacherId/classroom/:classroomId/start-date/:date/daily-report": readAttendanceRoom,
	"GET /reportCheckIn/start-date/:startDate/end-date/:endDate/admin-daily-report": readAll("attendance"),
	"GET /reportCheckIn/teacher/:teacherId/classroom/:classroomId/summary-report": readAttendanceRoom,
	"PATCH /reportCheckIn/:id/daily-report": ownOrAll("attendance.update", "attendance", recordedOrAdvised(findReport)),
	"GET /reportCheckIn/student/:studentId/classroom/:classroomId/start-date/:start/end-date/:end/weekly-report": recordsOrOwn("attendance", "studentId"),
	"DELETE /reportCheckIn/:id": ownOrAll("attendance.delete", "attendance", recordedCheckIn(findReport)),

	"POST /activity-check-in": both("activities.create", ownCheckIn),
	"GET /activity-check-in/teacher/:teacherId/classroom/:classroomId": staffRead("activities"),
	"GET /activity-check-in/teacher/:teacherId/classroom/:classroomId/start-date/:date/daily-report": staffRead("activities"),
	"GET /activity-check-in/start-date/:startDate/end-date/:endDate/admin-daily-report": readAll("activities"),
	"GET /activity-check-in/teacher/:teacherId/classroom/:classroomId/summary-report": staffRead("activities"),
	"PATCH /activity-check-in/:id/daily-report": ownOrAll("activities.update", "activities", recordedOrAdvised(findActivity)),
	"DELETE /activity-check-in/:id": ownOrAll("activities.delete", "activities", recordedCheckIn(findActivity)),

	"DELETE /goodness-individual/reset-all": both("goodness.delete", async ({ may }) => may("goodness.all")),
	"GET /goodness-individual/:studentId": recordsOrOwn("goodness", "studentId"),
	"POST /goodness-individual": "goodness.create",
	"POST /goodness-individual/group": "goodness.create",
	"POST /goodness-individual/search": async (target) => seesOthers(target, "goodness") || target.may("goodness.create"),
	"POST /goodness-individual/summary": anyOf("rankings.read", "goodness.read"),
	"DELETE /goodness-individual/:id": ownOrAll("goodness.delete", "goodness", recordedGoodness),
	"DELETE /badness-individual/reset-all": both("badness.delete", async ({ may }) => may("badness.all")),
	"GET /badness-individual/:studentId": recordsOrOwn("badness", "studentId"),
	"POST /badness-individual": "badness.create",
	"POST /badness-individual/group": "badness.create",
	"POST /badness-individual/search": async (target) => seesOthers(target, "badness") || target.may("badness.create"),
	"POST /badness-individual/summary": anyOf("rankings.read", "badness.read"),
	"DELETE /badness-individual/:id": ownOrAll("badness.delete", "badness", recordedBadness),

	"GET /visits/get-visit/all": staffRead("visits"),
	"GET /visits/report/summary": readAll("visits"),
	"GET /visits/teacher/students": staffRead("visits"),
	"GET /visits/:id": staffRead("visits"),
	"POST /visits": "visits.create",
	"POST /visits/sdq-assessments": "visits.create",
	"PUT /visits/:id": "visits.update",

	"GET /statistics/term": "statistics.read",
	"GET /statics/*": "signed-in",
	"DELETE /reportCheckIn/reset-term": both("attendance.delete", async ({ may }) => may("attendance.all")),
	"DELETE /activity-check-in/reset-term": both("activities.delete", async ({ may }) => may("activities.all")),
	"GET /attendance-summary/options": readAll("attendance"),
	"GET /attendance-summary/term": readAll("attendance"),
	// ทุกหน้าต้องรู้ว่ากำลังดูปีไหน
	"GET /academic-years/context": "signed-in",
	"GET /academic-years": "academicYears.read",
	"POST /academic-years": "academicYears.create",
	"POST /academic-years/:year/activate": "academicYears.update",
	"GET /academic-calendar/settings": "calendar.read",
	"GET /academic-calendar/settings/:year": anyOf("calendar.read", "academicYears.read"),
	"PUT /academic-calendar/settings": "calendar.update",
	"GET /academic-calendar/events": "calendar.read",
	"POST /academic-calendar/events": "calendar.create",
	"POST /academic-calendar/events/import/preview": "calendar.create",
	"POST /academic-calendar/events/import": "calendar.create",
	"PUT /academic-calendar/events/:id": "calendar.update",
	"DELETE /academic-calendar/events/:id": "calendar.delete",
	"GET /system-settings/branding": "public",
	"GET /system-settings": "signed-in",
	"PUT /system-settings": "settings.update",
	"PUT /system-settings/branding": "branding.update",
	"GET /privacy/policy": "public",
	"GET /privacy/consents": "signed-in",
	"PUT /privacy/consents": "signed-in",
	"GET /privacy/my-data/export": "signed-in",
	"GET /privacy/requests/me": "signed-in",
	"POST /privacy/requests": "signed-in",
	"GET /privacy/requests": "admin",
	"PATCH /privacy/requests/:id": "admin",
	"POST /privacy/requests/:id/anonymize": "admin",
};

const findRule = (method: string, route: string): Rule | undefined =>
	ACCESS_POLICY[`${method} ${route.replace(/^\/api(?=\/)/, "").replace(/(.)\/$/, "$1")}`];

const isAllowed = async (rule: Exclude<Rule, "public">, target: Target): Promise<boolean> => {
	if (rule === "signed-in") return true;
	if (rule === "admin") return target.user.roles === "Admin";
	return typeof rule === "function" ? rule(target) : target.may(rule);
};

/** route ที่แก้บัญชีผู้ใช้ บทบาทอื่นที่ได้สิทธิ์นี้ต้องแตะบัญชีผู้ดูแลระบบ หรือตั้งใครเป็นผู้ดูแลระบบไม่ได้ */
const CHANGES_USERS = /^(?!GET)\S+ \/(users|accounts|teachers)(\/|$)/;

const hasAdminRoleValue = (value: unknown, seen = new Set<unknown>()): boolean => {
	if (!value || typeof value !== "object" || seen.has(value)) return false;
	seen.add(value);
	if (Array.isArray(value)) return value.some((item) => hasAdminRoleValue(item, seen));
	for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
		if (key.toLowerCase() === "role" && typeof entry === "string" && entry.trim().toLowerCase() === "admin") {
			return true;
		}
		if (hasAdminRoleValue(entry, seen)) return true;
	}
	return false;
};

const collectTargetIds = (paramId: string | undefined, body: Record<string, unknown>): string[] => {
	const candidates = new Set<string>();
	const add = (value: unknown) => {
		if (typeof value === "string" && value.trim()) candidates.add(value.trim());
	};
	add(paramId);
	add(body.userId);
	add(body.accountId);
	add(body.teacherId);
	add(body.studentId);
	for (const key of ["user", "account", "teacher", "student"] as const) {
		const nested = body[key];
		if (nested && typeof nested === "object" && !Array.isArray(nested)) {
			add((nested as Record<string, unknown>).id);
			add((nested as Record<string, unknown>).userId);
		}
	}
	return [...candidates];
};

const reachesAdmin = async ({ user, params: { id }, body }: Target): Promise<boolean> => {
	if (user.roles === "Admin") return false;
	if (hasAdminRoleValue(body)) return true;
	const targetIds = collectTargetIds(id, body);
	if (targetIds.length === 0) return false;
	const admin = await prisma.user.findFirst({
		where: {
			role: "Admin",
			OR: targetIds.flatMap((targetId) => [
				{ id: targetId },
				{ username: targetId },
				{ account: { id: targetId } },
				{ teacher: { id: targetId } },
				{ student: { id: targetId } },
			]),
		},
		select: { id: true },
	});
	return Boolean(admin);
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
		const granted = typeof rule === "string" && !rule.includes(".") ? {} : await PermissionService.getFor(user.roles);
		const target: Target = {
			// auth module ใช้ payload จาก token ซึ่งมีแต่ sub
			user: { ...user, id: user.id ?? user.sub },
			params: (params ?? {}) as Record<string, string>,
			body: (body ?? {}) as Record<string, unknown>,
			may: (permission) => Boolean(granted[permission]),
		};
		if (!(await isAllowed(rule, target))) throw new ForbiddenError();
		if (CHANGES_USERS.test(`${request.method} ${route.replace(/^\/api(?=\/)/, "")}`) && (await reachesAdmin(target))) {
			throw new ForbiddenError();
		}
	},
);
