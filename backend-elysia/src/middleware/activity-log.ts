import { Elysia } from "elysia";
import type { JwtPayload } from "@/middleware/auth";
import { extractIp } from "@/middleware/rate-limiter";
import { createLogger } from "@/infrastructure/logging";
import { prisma } from "@/libs/prisma";
import { PermissionService } from "@/modules/permissions/service";

const log = createLogger();

type Body = Record<string, unknown>;
interface Target {
	id?: string;
	body: Body;
}

type Snapshot = Record<string, string | null>;

interface Activity {
	action: string;
	model: string;
	/** ชื่อของสิ่งที่ถูกแก้ อ่านก่อนทำรายการ เพราะหลังลบจะไม่มีให้อ่านแล้ว */
	describe?: (target: Target) => Promise<string | null | undefined>;
	/** ค่าที่อ่านก่อนและหลังแก้ เพื่อบอกว่าช่องไหนเปลี่ยนจากอะไรเป็นอะไร */
	snapshot?: (id: string) => Promise<Snapshot | null>;
}

const personSelect = { select: { title: true, firstName: true, lastName: true } } as const;
type Person = { title: string | null; firstName: string | null; lastName: string | null } | null | undefined;

const personName = (person: Person): string =>
	`${person?.title ?? ""}${person?.firstName ?? ""} ${person?.lastName ?? ""}`.trim();

const text = (value: unknown): string => (typeof value === "string" ? value : "");

const studentName = async (id: unknown): Promise<string | null> => {
	if (!text(id)) return null;
	const student = await prisma.student.findUnique({
		where: { id: text(id) },
		select: { studentId: true, user: { select: { account: personSelect } } },
	});
	if (!student) return null;
	return [personName(student.user?.account), student.studentId && `(${student.studentId})`].filter(Boolean).join(" ");
};

const teacherName = async (id: unknown): Promise<string | null> => {
	if (!text(id)) return null;
	const teacher = await prisma.teacher.findUnique({
		where: { id: text(id) },
		select: { user: { select: { account: personSelect } } },
	});
	return personName(teacher?.user?.account);
};

const classroomName = async (id: unknown): Promise<string | null | undefined> =>
	text(id)
		? (await prisma.classroom.findUnique({ where: { id: text(id) }, select: { name: true } }))?.name
		: null;

const newPersonName = (value: unknown): string => {
	const { title, firstName, lastName } = (value ?? {}) as Body;
	return personName({ title: text(title), firstName: text(firstName), lastName: text(lastName) });
};

/** ช่องเหล่านี้บันทึกแค่ว่ามีการเปลี่ยน ไม่เก็บค่าซ้ำไว้ในประวัติ */
const PRIVATE_FIELDS = new Set([
	"idCard",
	"birthDate",
	"bloodType",
	"phone",
	"email",
	"fatherName",
	"fatherPhone",
	"motherName",
	"motherPhone",
	"parentName",
	"parentPhone",
	"addressLine1",
	"subdistrict",
	"district",
	"province",
	"postcode",
	"country",
	"avatar",
	"visitDetail",
	"visitMap",
	"images",
	"branding",
]);

const accountSnapshot = {
	select: {
		title: true,
		firstName: true,
		lastName: true,
		idCard: true,
		birthDate: true,
		phone: true,
		addressLine1: true,
		avatar: true,
	},
} as const;

const flatten = (record: Record<string, string | Date | null | undefined>): Snapshot =>
	Object.fromEntries(
		Object.entries(record).map(([field, value]) => [
			field,
			(value instanceof Date ? value.toISOString() : value) || null,
		]),
	);

const snapshotAccount = async (id: string): Promise<Snapshot | null> => {
	const account = await prisma.account.findUnique({ where: { id }, ...accountSnapshot });
	return account && flatten(account);
};

const snapshotStudent = async (id: string): Promise<Snapshot | null> => {
	const student = await prisma.student.findUnique({
		where: { id },
		select: {
			studentId: true,
			status: true,
			classroom: { select: { name: true } },
			user: { select: { account: accountSnapshot } },
		},
	});
	return (
		student &&
		flatten({
			studentId: student.studentId,
			...student.user?.account,
			classroom: student.classroom?.name,
			status: student.status,
		})
	);
};

const snapshotTeacher = async (id: string): Promise<Snapshot | null> => {
	const teacher = await prisma.teacher.findUnique({
		where: { id },
		select: {
			jobTitle: true,
			academicStanding: true,
			status: true,
			department: { select: { name: true } },
			classrooms: { select: { classroom: { select: { name: true } } } },
			user: { select: { account: accountSnapshot } },
		},
	});
	return (
		teacher &&
		flatten({
			...teacher.user?.account,
			jobTitle: teacher.jobTitle,
			academicStanding: teacher.academicStanding,
			department: teacher.department?.name,
			classrooms: teacher.classrooms
				.map(({ classroom }) => classroom?.name)
				.filter(Boolean)
				.sort()
				.join(", "),
			status: teacher.status,
		})
	);
};

const nameOnly = { select: { name: true } } as const;

const snapshotClassroom = async (id: string): Promise<Snapshot | null> => {
	const classroom = await prisma.classroom.findUnique({
		where: { id },
		select: {
			classroomId: true,
			name: true,
			description: true,
			status: true,
			level: { select: { levelName: true } },
			program: nameOnly,
			department: nameOnly,
		},
	});
	if (!classroom) return null;
	const { level, program, department, ...rest } = classroom;
	return flatten({ ...rest, level: level?.levelName, program: program?.name, department: department?.name });
};

const snapshotDepartment = async (id: string): Promise<Snapshot | null> => {
	const department = await prisma.department.findUnique({
		where: { id },
		select: {
			departmentId: true,
			name: true,
			description: true,
			status: true,
			headTeacherId: true,
			supervisorTeacherId: true,
		},
	});
	return department && flatten(department);
};

const snapshotProgram = async (id: string): Promise<Snapshot | null> => {
	const program = await prisma.program.findUnique({
		where: { id },
		select: {
			programId: true,
			name: true,
			description: true,
			status: true,
			level: { select: { levelName: true } },
			department: nameOnly,
		},
	});
	if (!program) return null;
	const { level, department, ...rest } = program;
	return flatten({ ...rest, level: level?.levelName, department: department?.name });
};

/** หนึ่งช่องต่อนักเรียนหนึ่งคน ประวัติจึงบอกได้ว่าใครถูกเปลี่ยนจากขาดเป็นมา */
const attendanceByStudent = async (groups: Record<string, string[]>): Promise<Snapshot> => {
	const students = await prisma.student.findMany({
		where: { id: { in: Object.values(groups).flat() } },
		select: { id: true, studentId: true, user: { select: { account: personSelect } } },
	});
	const names = new Map(
		students.map((student) => [student.id, `${personName(student.user?.account)} (${student.studentId ?? "-"})`]),
	);
	return Object.fromEntries(
		Object.entries(groups).flatMap(([label, ids]) =>
			ids.map((id) => [(names.get(id) ?? id).replaceAll(",", " "), label]),
		),
	);
};

const snapshotCheckIn = async (id: string): Promise<Snapshot | null> => {
	const report = await prisma.reportCheckIn.findUnique({
		where: { id },
		select: { present: true, absent: true, late: true, leave: true, internship: true },
	});
	return (
		report &&
		attendanceByStudent({
			มา: report.present,
			ขาด: report.absent,
			สาย: report.late,
			ลา: report.leave,
			ฝึกงาน: report.internship,
		})
	);
};

const snapshotActivityCheckIn = async (id: string): Promise<Snapshot | null> => {
	const report = await prisma.activityCheckInReport.findUnique({
		where: { id },
		select: { present: true, absent: true },
	});
	return report && attendanceByStudent({ มา: report.present, ขาด: report.absent });
};

const snapshotVisit = async (id: string): Promise<Snapshot | null> => {
	const visit = await prisma.visitStudent.findUnique({
		where: { id },
		select: { visitDate: true, visitNo: true, academicYear: true, visitDetail: true, visitMap: true, images: true },
	});
	return (
		visit &&
		flatten({
			visitDate: visit.visitDate,
			visitNo: visit.visitNo?.toString(),
			academicYear: visit.academicYear,
			visitDetail: JSON.stringify(visit.visitDetail),
			visitMap: visit.visitMap,
			images: visit.images.join(","),
		})
	);
};

const snapshotSettings = async (): Promise<Snapshot | null> => {
	const settings = await prisma.systemSetting.findFirst({
		omit: { id: true, key: true, createdAt: true, updatedAt: true, createdBy: true, updatedBy: true },
	});
	return (
		settings &&
		flatten({
			...settings,
			branding: JSON.stringify(settings.branding),
			inactiveLockEnabled: String(settings.inactiveLockEnabled),
			inactiveLockDays: String(settings.inactiveLockDays),
		})
	);
};

const pickChanges = (before: Snapshot, after: Snapshot) => {
	const fields = Object.keys({ ...before, ...after }).filter((field) => (before[field] ?? null) !== (after[field] ?? null));
	if (fields.length === 0) return {};
	const pick = (values: Snapshot) =>
		JSON.stringify(
			Object.fromEntries(
				fields.filter((field) => !PRIVATE_FIELDS.has(field)).map((field) => [field, values[field] ?? null]),
			),
		);
	return { fieldName: fields.join(","), oldValue: pick(before), newValue: pick(after) };
};

const bodyName = async ({ body }: Target) => text(body.name);
const byStudentId = ({ id }: Target) => studentName(id);
const byTeacherId = ({ id }: Target) => teacherName(id);
const byStudentKey = ({ body }: Target) => studentName(body.studentKey);
const byClassroomBody = ({ body }: Target) => classroomName(body.classroomId);
const groupSize = async ({ body }: Target) =>
	Array.isArray(body.students) ? `นักเรียน ${body.students.length} คน` : null;

const behaviorRecord = { select: { studentKey: true } } as const;
const checkInRecord = { select: { classroom: { select: { name: true } } } } as const;

/**
 * รายการที่บันทึกลงประวัติการใช้งาน อ้างด้วย method และ route ที่ไม่มี /api
 * ทุก route ที่เปลี่ยนข้อมูลต้องอยู่ในนี้หรือใน UNRECORDED_ROUTES มีเทสต์ตรวจไว้
 */
const ACTIVITIES: Record<string, Activity> = {
	"POST /students/profile/:id": {
		action: "CREATE_STUDENT",
		model: "Student",
		describe: async ({ body }) => `${newPersonName(body)} (${text(body.studentId)})`,
	},
	"PUT /students/profile/:id": { action: "UPDATE_STUDENT", model: "Student", describe: byStudentId, snapshot: snapshotStudent },
	"DELETE /students/:id": { action: "DELETE_STUDENT", model: "Student", describe: byStudentId },
	"POST /students/upload": { action: "IMPORT_STUDENTS", model: "Student" },

	"POST /teachers": {
		action: "CREATE_TEACHER",
		model: "Teacher",
		describe: async ({ body }) => newPersonName(body.teacher),
	},
	"PUT /teachers/:id": { action: "UPDATE_TEACHER", model: "Teacher", describe: byTeacherId, snapshot: snapshotTeacher },
	"PUT /teachers/:id/profile": { action: "UPDATE_TEACHER", model: "Teacher", describe: byTeacherId, snapshot: snapshotTeacher },
	"PUT /teachers/:id/classrooms": { action: "UPDATE_TEACHER_CLASSROOMS", model: "Teacher", describe: byTeacherId, snapshot: snapshotTeacher },
	"DELETE /teachers/:id": { action: "DELETE_TEACHER", model: "Teacher", describe: byTeacherId },
	"POST /teachers/upload": { action: "IMPORT_TEACHERS", model: "Teacher" },

	"PATCH /accounts/:id": {
		action: "UPDATE_ACCOUNT",
		model: "Account",
		snapshot: snapshotAccount,
		describe: async ({ id }) => personName(await prisma.account.findUnique({ where: { id }, ...personSelect })),
	},
	"POST /users": {
		action: "CREATE_USER",
		model: "User",
		describe: async ({ body }) => text(body.username),
	},
	"PATCH /users/:id": {
		action: "UPDATE_USER",
		model: "User",
		describe: async ({ id }) => {
			const user = await prisma.user.findUnique({
				where: { id },
				select: { username: true, account: personSelect },
			});
			return user && (personName(user.account) || user.username);
		},
	},
	"PUT /users/update/password": { action: "CHANGE_PASSWORD", model: "User" },
	"POST /auth/register": { action: "REGISTER", model: "User" },
	"POST /auth/logout": { action: "Logout", model: "User" },
	"PUT /auth/me/appearance": { action: "UPDATE_APPEARANCE", model: "UserPreference" },
	"POST /accounts": { action: "CREATE_ACCOUNT", model: "Account", describe: async ({ body }) => newPersonName(body) },
	"DELETE /accounts/:id": {
		action: "DELETE_ACCOUNT",
		model: "Account",
		describe: async ({ id }) => personName(await prisma.account.findUnique({ where: { id }, ...personSelect })),
	},
	"PUT /auth/update/password": { action: "CHANGE_PASSWORD", model: "User" },
	"PUT /users/update/password/:id": {
		action: "RESET_PASSWORD",
		model: "User",
		describe: async ({ id }) => {
			const user = await prisma.user.findUnique({
				where: { id },
				select: { username: true, account: personSelect },
			});
			return user && (personName(user.account) || user.username);
		},
	},

	"POST /reportCheckIn": { action: "CheckIn", model: "ReportCheckIn", describe: byClassroomBody },
	"PATCH /reportCheckIn/:id/daily-report": {
		action: "UPDATE_CHECK_IN",
		snapshot: snapshotCheckIn,
		model: "ReportCheckIn",
		describe: async ({ id }) =>
			(await prisma.reportCheckIn.findUnique({ where: { id }, ...checkInRecord }))?.classroom?.name,
	},
	"DELETE /reportCheckIn/:id": {
		action: "DELETE_CHECK_IN",
		model: "ReportCheckIn",
		describe: async ({ id }) =>
			(await prisma.reportCheckIn.findUnique({ where: { id }, ...checkInRecord }))?.classroom?.name,
	},
	"POST /activity-check-in": { action: "ACTIVITY_CHECK_IN", model: "ActivityCheckInReport", describe: byClassroomBody },
	"PATCH /activity-check-in/:id/daily-report": {
		action: "UPDATE_ACTIVITY_CHECK_IN",
		snapshot: snapshotActivityCheckIn,
		model: "ActivityCheckInReport",
		describe: async ({ id }) =>
			(await prisma.activityCheckInReport.findUnique({ where: { id }, ...checkInRecord }))?.classroom?.name,
	},
	"DELETE /activity-check-in/:id": {
		action: "DELETE_ACTIVITY_CHECK_IN",
		model: "ActivityCheckInReport",
		describe: async ({ id }) =>
			(await prisma.activityCheckInReport.findUnique({ where: { id }, ...checkInRecord }))?.classroom?.name,
	},

	"POST /goodness-individual": { action: "CREATE_GOODNESS", model: "GoodnessIndividual", describe: byStudentKey },
	"POST /goodness-individual/group": { action: "CREATE_GOODNESS", model: "GoodnessIndividual", describe: groupSize },
	"DELETE /goodness-individual/:id": {
		action: "DELETE_GOODNESS",
		model: "GoodnessIndividual",
		describe: async ({ id }) =>
			studentName((await prisma.goodnessIndividual.findUnique({ where: { id }, ...behaviorRecord }))?.studentKey),
	},
	"POST /badness-individual": { action: "CREATE_BADNESS", model: "BadnessIndividual", describe: byStudentKey },
	"POST /badness-individual/group": { action: "CREATE_BADNESS", model: "BadnessIndividual", describe: groupSize },
	"DELETE /badness-individual/:id": {
		action: "DELETE_BADNESS",
		model: "BadnessIndividual",
		describe: async ({ id }) =>
			studentName((await prisma.badnessIndividual.findUnique({ where: { id }, ...behaviorRecord }))?.studentKey),
	},

	"POST /visits": { action: "CREATE_VISIT", model: "VisitStudent", describe: byStudentKey },
	"PUT /visits/:id": { action: "UPDATE_VISIT", model: "VisitStudent", describe: byStudentKey, snapshot: snapshotVisit },
	"POST /visits/sdq-assessments": { action: "CREATE_SDQ", model: "VisitStudent", describe: byStudentKey },

	"POST /classrooms": { action: "CREATE_CLASSROOM", model: "Classroom", describe: bodyName },
	"PATCH /classrooms/:id": {
		action: "UPDATE_CLASSROOM",
		model: "Classroom",
		describe: ({ id }) => classroomName(id),
		snapshot: snapshotClassroom,
	},
	"DELETE /classrooms/:id": {
		action: "DELETE_CLASSROOM",
		model: "Classroom",
		describe: ({ id }) => classroomName(id),
	},
	"POST /classrooms/upload": { action: "IMPORT_CLASSROOMS", model: "Classroom" },
};

const NAMED = {
	departments: { suffix: "DEPARTMENT", model: "Department", snapshot: snapshotDepartment, find: (id?: string) => prisma.department.findUnique({ where: { id }, select: { name: true } }) },
	programs: { suffix: "PROGRAM", model: "Program", snapshot: snapshotProgram, find: (id?: string) => prisma.program.findUnique({ where: { id }, select: { name: true } }) },
};
for (const [path, { suffix, model, snapshot, find }] of Object.entries(NAMED)) {
	const describe = async ({ id }: Target) => (await find(id))?.name;
	ACTIVITIES[`POST /${path}`] = { action: `CREATE_${suffix}`, model, describe: bodyName };
	ACTIVITIES[`PATCH /${path}/:id`] = { action: `UPDATE_${suffix}`, model, describe, snapshot };
	ACTIVITIES[`DELETE /${path}/:id`] = { action: `DELETE_${suffix}`, model, describe };
	ACTIVITIES[`POST /${path}/upload`] = { action: `IMPORT_${suffix}S`, model };
}

ACTIVITIES["PUT /departments/org-chart/executives/:teacherId"] = {
	action: "UPDATE_ORG_EXECUTIVE",
	model: "Teacher",
	describe: ({ id }) => teacherName(id),
	snapshot: async (id: string) => {
		const teacher = await prisma.teacher.findUnique({
			where: { id },
			select: { adminPosition: true, adminDivision: true },
		});
		return teacher && flatten(teacher);
	},
};

ACTIVITIES["PUT /permissions/roles"] = {
	action: "UPDATE_PERMISSIONS",
	model: "RolePermission",
	describe: async () => "สิทธิ์การใช้งาน",
	snapshot: async () =>
		Object.fromEntries(
			Object.entries(await PermissionService.getAll()).flatMap(([role, permissions]) =>
				Object.entries(permissions).map(([key, allowed]) => [`${role}.${key}`, allowed ? "เปิด" : "ปิด"]),
			),
		),
};
ACTIVITIES["PUT /system-settings"] = { action: "UPDATE_SETTINGS", model: "SystemSetting", snapshot: snapshotSettings };
ACTIVITIES["PUT /system-settings/branding"] = { action: "UPDATE_BRANDING", model: "SystemSetting", snapshot: snapshotSettings };


const describeEvent = async ({ id, body }: Target) =>
	id
		? (await prisma.academicCalendarEvent.findUnique({ where: { id }, select: { title: true } }))?.title
		: text(body.title);
const snapshotEvent = async (id: string): Promise<Snapshot | null> => {
	const event = await prisma.academicCalendarEvent.findUnique({
		where: { id },
		select: { title: true, category: true, startDate: true, endDate: true, description: true },
	});
	return event && flatten(event);
};
ACTIVITIES["POST /academic-calendar/events"] = { action: "CREATE_CALENDAR_EVENT", model: "AcademicCalendarEvent", describe: describeEvent };
ACTIVITIES["POST /academic-calendar/events/import"] = {
	action: "IMPORT_CALENDAR_EVENTS",
	model: "AcademicCalendarEvent",
	// ชื่อไฟล์มาจากผู้ใช้ จึงตัดอักขระพิเศษและจำกัดความยาวก่อนเก็บ
	describe: async ({ body }) =>
		body.file instanceof File ? body.file.name.replace(/[^\p{L}\p{M}\p{N} ._()-]/gu, "").slice(0, 120) : null,
};
ACTIVITIES["PUT /academic-calendar/events/:id"] = {
	action: "UPDATE_CALENDAR_EVENT", model: "AcademicCalendarEvent", describe: describeEvent, snapshot: snapshotEvent,
};
ACTIVITIES["DELETE /academic-calendar/events/:id"] = { action: "DELETE_CALENDAR_EVENT", model: "AcademicCalendarEvent", describe: describeEvent };

const describeYear = async ({ body }: Target) => `ปีการศึกษา ${Number(body.academicYear)}`;
ACTIVITIES["PUT /academic-calendar/settings"] = { action: "UPDATE_ACADEMIC_TERMS", model: "AcademicYear", describe: describeYear };
ACTIVITIES["POST /academic-years"] = { action: "CREATE_ACADEMIC_YEAR", model: "AcademicYear", describe: describeYear };

export const activityKeys = Object.keys(ACTIVITIES);

/** route ที่ไม่ใช่ GET แต่ไม่ต้องบันทึกที่นี่ */
export const UNRECORDED_ROUTES = new Set([
	// การอ่านและรับแจ้งเตือนเป็นค่าส่วนตัวของผู้ใช้
	"POST /notifications/read",
	"POST /notifications/subscribe",
	"POST /notifications/unsubscribe",
	"POST /notifications/test",
	// service หรือ route เขียน audit log เอง
	"POST /attendance/leader/assign",
	"POST /attendance/leader/submit",
	"POST /attendance/leader/close",
	"POST /attendance/assign",
	"POST /attendance/close",
	"POST /attendance/grant",
	"POST /auth/login",
	"POST /auth/token-exchange",
	"POST /auth/prepare-better-auth",
	"POST /users/:id/reset-mfa",
	"POST /users/:id/reset-passkey",
	"POST /users/:id/unlock",
	"POST /users/:id/lock",
	"POST /users/:id/require-password-change",
	"PUT /users/security-policy",
	"DELETE /teachers/login-days",
	"POST /students/promote-classroom",
	"POST /students/graduate-classroom",
	"DELETE /students/classroom/:id",
	"DELETE /goodness-individual/reset-all",
	"DELETE /reportCheckIn/reset-term",
	"DELETE /activity-check-in/reset-term",
	"POST /academic-years/:year/activate",
	"DELETE /badness-individual/reset-all",
	"PUT /privacy/consents",
	"POST /privacy/requests",
	"PATCH /privacy/requests/:id",
	"POST /privacy/requests/:id/anonymize",
	// อ่านอย่างเดียว
	"POST /academic-calendar/events/import/preview",
	"POST /students/search-with-params",
	"POST /classrooms/search",
	"POST /goodness-individual/search",
	"POST /goodness-individual/summary",
	"POST /badness-individual/search",
	"POST /badness-individual/summary",
	// ต่ออายุ token โดยผู้ใช้ไม่ได้สั่ง
	"POST /auth/refresh",
]);

const findActivity = (method: string, route: string): Activity | undefined =>
	ACTIVITIES[`${method} ${route.replace(/^\/api(?=\/)/, "").replace(/(.)\/$/, "$1")}`];

const noted = new WeakMap<Request, { detail: string | null; before: Snapshot | null }>();

const isFailure = (status: unknown, response: unknown): boolean =>
	(typeof status === "number" && status >= 400) ||
	(response instanceof Response && !response.ok) ||
	(typeof response === "object" && response !== null && "success" in response && response.success === false);

/** บันทึกการเพิ่ม แก้ไข และลบข้อมูลที่สำเร็จ ถ้าเขียนประวัติไม่ได้ งานของผู้ใช้ต้องไม่ล้มตาม */
export const activityLog = new Elysia({ name: "activity-log" })
	.onBeforeHandle({ as: "global" }, async ({ request, route, params, body }) => {
		const activity = findActivity(request.method, route);
		if (!activity?.describe && !activity?.snapshot) return;
		try {
			const id = (params as Record<string, string> | undefined)?.id;
			const [detail, before] = await Promise.all([
				activity.describe?.({ id, body: (body ?? {}) as Body }),
				activity.snapshot?.(id ?? "") ?? null,
			]);
			noted.set(request, { detail: detail || null, before });
		} catch (error) {
			log.warn("[activity-log] failed to describe activity", { action: activity.action, error });
		}
	})
	.onAfterHandle({ as: "global" }, async (context) => {
		const { request, route, params, headers, set } = context;
		const activity = findActivity(request.method, route);
		const user = (context as unknown as { user?: JwtPayload | null }).user;
		const response = (context as unknown as { responseValue?: unknown }).responseValue;
		// คนที่สมัครเองยังไม่มี token
		const username = user?.username ?? (activity?.action === "REGISTER" ? text((context.body as Body)?.username) : "");
		if (!activity || !username || isFailure(set.status, response)) return;
		const id = (params as Record<string, string> | undefined)?.id;
		const { detail = null, before = null } = noted.get(request) ?? {};
		try {
			const after = before && activity.snapshot ? await activity.snapshot(id ?? "") : null;
			await prisma.auditLog.create({
				data: {
					action: activity.action,
					model: activity.model,
					recordId: id ?? null,
					detail,
					...(before && after ? pickChanges(before, after) : {}),
					ipAddr: extractIp(headers),
					browser: headers["user-agent"] ?? null,
					createdBy: username,
				},
			});
		} catch (error) {
			// log ของ server เป็นที่เดียวที่เหลือให้ตามย้อนหลังได้ จึงต้องบอกว่าใครทำกับอะไร
			log.error("[activity-log] failed to write activity", { action: activity.action, recordId: id, username, error });
		}
	});
