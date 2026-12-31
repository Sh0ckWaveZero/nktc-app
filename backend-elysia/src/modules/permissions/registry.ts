/**
 * สิ่งที่ผู้ดูแลระบบเปิดปิดให้แต่ละบทบาทได้ ที่นี่บอกแค่ว่ามีสิทธิ์อะไรให้เลือกและค่าเริ่มต้น ค่าจริงอยู่ในฐานข้อมูล
 * `all` คือทำได้กับรายการของทุกคน ไม่ใช่เฉพาะของตัวเอง
 * มีสำเนาที่ frontend/src/configs/permissions.ts และมีเทสต์ตรวจว่าตรงกัน
 */
export const RESOURCE_ACTIONS = {
	students: ["read", "create", "update", "delete"],
	studentImport: ["create"],
	teachers: ["read", "create", "update", "delete"],
	accounts: ["read", "create", "update", "delete"],
	attendance: ["read", "create", "update", "delete", "all"],
	activities: ["read", "create", "update", "delete", "all"],
	goodness: ["read", "create", "delete", "all"],
	badness: ["read", "create", "delete", "all"],
	visits: ["read", "create", "update", "all"],
	rankings: ["read"],
	statistics: ["read"],
	results: ["read"],
	departments: ["read", "create", "update", "delete"],
	classrooms: ["read", "create", "update", "delete"],
	programs: ["read", "create", "update", "delete"],
	academicYears: ["read", "create", "update"],
	calendar: ["read", "create", "update", "delete"],
	branding: ["read", "update"],
	settings: ["update"],
	history: ["read"],
} as const;

export const ROLES = ["Admin", "Executive", "Teacher", "Student", "Parent"] as const;
export type RoleName = (typeof ROLES)[number];

type Resources = typeof RESOURCE_ACTIONS;
export type Permission = { [R in keyof Resources]: `${R}.${Resources[R][number]}` }[keyof Resources];
export type Permissions = Record<Permission, boolean>;

export const PERMISSIONS = Object.entries(RESOURCE_ACTIONS).flatMap(([resource, actions]) =>
	actions.map((action) => `${resource}.${action}` as Permission),
);

/** บันทึกในนามครูที่มีห้อง บทบาทอื่นไม่มีข้อมูลให้บันทึก จึงเปิดให้ไม่ได้ */
const NEEDS_TEACHER: Permission[] = ["attendance.create", "activities.create", "visits.create", "visits.update"];

export const isAvailable = (role: RoleName, permission: Permission): boolean =>
	role === "Teacher" || !NEEDS_TEACHER.includes(permission);

const only = (...granted: Permission[]): Permissions =>
	Object.fromEntries(PERMISSIONS.map((key) => [key, granted.includes(key)])) as Permissions;

export const DEFAULT_PERMISSIONS: Record<RoleName, Permissions> = {
	Admin: only(
		...PERMISSIONS.filter(
			(key) => isAvailable("Admin", key) && !["goodness.create", "badness.create", "results.read"].includes(key),
		),
	),
	Executive: only(
		"students.read",
		"teachers.read",
		"attendance.read", "attendance.all",
		"activities.read", "activities.all",
		"goodness.read", "goodness.all",
		"badness.read", "badness.all",
		"visits.read", "visits.all",
		"rankings.read",
		"statistics.read",
		"departments.read",
		"classrooms.read",
		"programs.read",
		"academicYears.read",
		"calendar.read",
		"history.read",
	),
	Teacher: only(
		"students.read", "students.create", "students.update",
		"attendance.read", "attendance.create", "attendance.update", "attendance.delete",
		"activities.read", "activities.create", "activities.update", "activities.delete",
		"goodness.read", "goodness.create", "goodness.delete",
		"badness.read", "badness.create", "badness.delete",
		"visits.read", "visits.create", "visits.update",
		"rankings.read",
		"calendar.read",
	),
	Student: only("attendance.read", "activities.read", "goodness.read", "badness.read", "rankings.read", "results.read"),
	Parent: only(),
};
