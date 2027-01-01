import { withAcademicYearContext } from "@/libs/academic-year-context";
import { afterEach, beforeEach, describe, expect, it, mock, spyOn } from "bun:test";

process.env.JWT_SECRET = "test-jwt-secret-minimum-32-chars!!";

const NOT_MINE = "someone-else";
const USERS: Record<string, { id: string; username: string; role: string; status: string }> = Object.fromEntries(
	["Admin", "Teacher", "Student", "Parent"].map((role) => [
		`user-${role}`,
		{ id: `user-${role}`, username: `name-${role}`, role, status: "active" },
	]),
);
const report = (id: string) => ({
	id,
	teacherId: id === "mine" ? "teacher-1" : NOT_MINE,
	createdBy: null,
	classroomId: id === "advised" ? "my-room" : "other-room",
	classroom: { name: "ห้อง" },
	present: [],
	absent: [],
	late: [],
	leave: [],
	internship: [],
});
let stored: Record<string, Record<string, unknown>> = {};
const audits = mock((_args: { data: Record<string, string> }) => ({}));
const writes = mock(async (_name: string, _args: unknown) => ({}));

/** คืนค่าเท่าที่ policy ใช้ ส่วน query อื่นตอบว่าไม่พบ และนับทุกคำสั่งที่เขียนข้อมูล */
type Args = { where: Record<string, string> };
const answers: Record<string, (args: Args) => unknown> = {
	"leaderAttendance.findFirst": () => null,
	"rolePermisssion.findUnique": ({ where }) => stored[where.name] && { permissions: stored[where.name] },
	"rolePermisssion.findMany": () => Object.entries(stored).map(([name, permissions]) => ({ name, permissions })),
	"rolePermisssion.upsert": (args) => {
		stored[args.where.name] = (args as unknown as { update: { permissions: Record<string, boolean> } }).update.permissions;
	},
	"user.findFirst": ({ where }) =>
		(where.OR as unknown as { id?: string; username?: string; student?: { id?: string } }[] | undefined)?.some(
			({ id, username, student }) =>
				id === "user-Admin" || username === "name-Admin" || student?.id === "student-Admin",
		)
			? { id: "user-Admin" }
			: null,
	"auditLog.create": (args) => audits(args as unknown as { data: Record<string, string> }),
	"user.findUnique": ({ where }) => USERS[where.id] ?? null,
	"teacher.findFirst": ({ where }) => (where.userId === "user-Teacher" ? { id: "teacher-1" } : null),
	"student.findFirst": ({ where }) =>
		where.userId === "user-Student" ? { id: "student-1", studentId: "6701", classroomId: "my-room" } : null,
	"account.findFirst": ({ where }) => (where.id === `account-of-${where.userId}` ? { id: where.id } : null),
	"teacherOnClassroom.findFirst": ({ where }) => (where.classroomId === "my-room" ? { id: "x" } : null),
	"reportCheckIn.findUnique": ({ where }) => report(where.id),
	"activityCheckInReport.findUnique": ({ where }) => report(where.id),
	"goodnessIndividual.findFirst": ({ where }) =>
		where.id === "mine" && where.createdBy === "user-Teacher" ? { id: "mine" } : null,
	"badnessIndividual.findFirst": ({ where }) =>
		where.id === "mine" && where.createdBy === "user-Teacher" ? { id: "mine" } : null,
};
const model = (name: string) =>
	new Proxy({}, {
		get: (_, method: string) => async (args: Args) => {
			const answer = answers[`${name}.${method}`];
			if (answer) return answer(args);
			if (/^(create|update|delete|upsert)/.test(method) && name !== "auditLog") return writes(`${name}.${method}`, args);
			return /^(findMany|groupBy)/.test(method) ? [] : method === "count" ? 0 : null;
		},
	});
const prisma = new Proxy({} as Record<string, unknown>, {
	get: (cache, name: string) => {
		if (name === "$queryRaw") return async () => [];
		cache[name] ??= name === "$transaction" ? async (run: (tx: unknown) => unknown) => (typeof run === "function" ? run(prisma) : Promise.all(run as Promise<unknown>[])) : model(name);
		return cache[name];
	},
});
mock.module("@/libs/prisma", () => ({ prisma, unscopedPrisma: prisma }));
mock.module("@/infrastructure/logging", () => {
	const logger = { info: () => {}, warn: () => {}, error: () => {}, debug: () => {} };
	return { logger, createLogger: () => logger };
});

const { Elysia } = await import("elysia");
const { jwt } = await import("@elysiajs/jwt");
const { errorHandler } = await import("@/plugins/error-handler");
const { responsePlugin } = await import("@/plugins/response");
const { api } = await import("@/api");
const { ACCESS_POLICY } = await import("@/middleware/access-policy");
const { PERMISSIONS } = await import("@/modules/permissions/registry");
const { VisitService } = await import("@/modules/visits/service");

// ต่อแบบเดียวกับ src/index.ts
const app = new Elysia()
	.use(errorHandler)
	.use(responsePlugin)
	.use(api)
	.mount(async (request: Request) => new Response(`mounted ${new URL(request.url).pathname}`));

const signer = new Elysia()
	.use(jwt({ name: "jwt", secret: process.env.JWT_SECRET! }))
	.get("/:role", ({ jwt, params: { role } }) => jwt.sign({ sub: `user-${role}`, username: `name-${role}`, roles: role }));

const call = async (role: string | null, method: string, path: string, body?: unknown) => {
	const headers: Record<string, string> = { "content-type": "application/json" };
	if (role) {
		const token = await signer.handle(new Request(`http://localhost/${role}`)).then((res) => res.text());
		headers.authorization = `Bearer ${token}`;
	}
	return withAcademicYearContext({ academicYear: 2569, activeAcademicYear: 2569, version: 1, expectedVersion: 1 }, () => app.handle(
		new Request(`http://localhost/api${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }),
	));
};
const status = async (...args: Parameters<typeof call>) => (await call(...args)).status;

const routes = api.routes
	.filter(({ path }) => path !== "/api/health")
	.map(({ method, path }) => `${method} ${path.replace(/^\/api/, "").replace(/(.)\/$/, "$1")}`);
const checkInBody = (teacherId: string) => ({ teacherId, classroomId: "my-room", checkInDate: "2026-12-29" });

describe("access policy", () => {
	beforeEach(() => {
		writes.mockClear();
		audits.mockClear();
		stored = {};
	});

	it("has a rule for every route, and no rule for a route that is gone", () => {
		expect(routes.filter((route) => !(route in ACCESS_POLICY))).toEqual([]);
		expect(Object.keys(ACCESS_POLICY).filter((key) => !routes.includes(key))).toEqual([]);
	});

	it("shows the login page its branding without a login", async () => {
		expect(await status(null, "GET", "/system-settings/branding")).not.toBe(401);
	});

	it("shows the privacy notice without a login", async () => {
		expect(await status(null, "GET", "/privacy/policy")).not.toBe(401);
	});

	it("leaves the Better Auth handler mounted next to it open", async () => {
		const res = await app.handle(new Request("http://localhost/api/auth/better-auth/get-session"));
		expect(res.status).toBe(200);
		expect(await res.text()).toContain("/api/auth/better-auth/get-session");
	});

	it("asks for a login on every route that is not public", async () => {
		for (const [route, rule] of Object.entries(ACCESS_POLICY)) {
			if (rule === "public") continue;
			const [method, path] = route.split(" ");
			// body ที่ไม่ครบถูกปฏิเสธก่อนด้วย 4xx อื่นได้ แต่ต้องไม่มีทางสำเร็จ
			expect([route, (await status(null, method, path.replace(/:\w+|\*/g, "x"), method === "GET" ? undefined : {})) >= 400]).toEqual([route, true]);
		}
		expect(writes).not.toHaveBeenCalled();
	});

	const BLOCKED: [string, string, unknown?][] = [
		["GET", "/accounts"],
		["GET", `/accounts/${NOT_MINE}`],
		["PATCH", `/accounts/${NOT_MINE}`, { firstName: "x" }],
		["DELETE", `/accounts/${NOT_MINE}`],
		["DELETE", `/teachers/${NOT_MINE}`],
		["PUT", `/teachers/${NOT_MINE}/profile`, { user: { id: "u" }, teacher: { id: NOT_MINE }, account: {} }],
		["PUT", `/teachers/${NOT_MINE}/classrooms`, { classrooms: [] }],
		["DELETE", `/students/${NOT_MINE}`],
		["DELETE", `/reportCheckIn/${NOT_MINE}`],
		["PATCH", `/reportCheckIn/${NOT_MINE}/daily-report`, { present: [] }],
		["POST", "/reportCheckIn", checkInBody(NOT_MINE)],
		["POST", "/activity-check-in", checkInBody(NOT_MINE)],
		["DELETE", `/activity-check-in/${NOT_MINE}`],
		["DELETE", `/goodness-individual/${NOT_MINE}`],
		["DELETE", `/badness-individual/${NOT_MINE}`],
		["GET", "/audit-log"],
	];

	it.each(["Teacher", "Student", "Parent"])("refuses %s on data of others", async (role) => {
		for (const [method, path, body] of BLOCKED) {
			expect([method, path, await status(role, method, path, body)]).toEqual([method, path, 403]);
		}
		expect(writes).not.toHaveBeenCalled();
	});

	it("keeps students and parents away from data of the school", async () => {
		const own = /:id$|:studentId|trophy|classroom\/:id\/teacher|:username|^GET \/(departments|programs)(\/:id)?$/;
		for (const [route, rule] of Object.entries(ACCESS_POLICY)) {
			const [method, path] = route.split(" ");
			if (method !== "GET" || rule === "public" || rule === "signed-in" || own.test(route)) continue;
			const url = path.replace(/:date/g, "2026-12-29").replace(/:\w+/g, "x");
			// 422 คือ query ไม่ครบ ซึ่งถูกปฏิเสธก่อนถึงการเช็กสิทธิ์
			for (const role of ["Student", "Parent"]) {
				expect([route, role, [403, 422].includes(await status(role, method, url))]).toEqual([route, role, true]);
			}
		}
		expect(await status("Student", "GET", `/students/profile/${NOT_MINE}`)).toBe(403);
		expect(await status("Student", "GET", "/goodness-individual/6799")).toBe(403);
		expect(await status("Student", "GET", "/users/name-Teacher")).toBe(403);
	});

	it("lets students read their own records", async () => {
		expect(await status("Student", "GET", "/goodness-individual/6701")).toBe(200);
		expect(await status("Student", "GET", "/students/classroom/my-room/teacher")).toBe(200);
		expect(await status("Student", "GET", "/students/classroom/other-room/teacher")).toBe(403);
	});

	it("lets teachers do their own work", async () => {
		expect(await status("Teacher", "GET", "/students/list")).toBe(200);
		expect(await status("Teacher", "POST", "/reportCheckIn", checkInBody("teacher-1"))).toBe(201);
		expect(await status("Teacher", "PATCH", "/reportCheckIn/mine/daily-report", { present: [] })).toBe(200);
		expect(await status("Teacher", "PATCH", "/reportCheckIn/advised/daily-report", { present: [] })).toBe(200);
		expect(await status("Teacher", "DELETE", "/reportCheckIn/advised")).toBe(403);
		for (const path of ["/reportCheckIn/mine", "/activity-check-in/mine", "/goodness-individual/mine", "/badness-individual/mine"]) {
			expect([path, (await status("Teacher", "DELETE", path)) < 300]).toEqual([path, true]);
		}
	});

	it("records the signed-in teacher as the author, whatever the request says", async () => {
		const body = { studentId: "6701", studentKey: "s", classroomId: "c", badnessScore: 5, badnessDetail: "x", createdBy: NOT_MINE };
		expect(await status("Teacher", "POST", "/badness-individual", body)).toBe(201);
		expect(writes.mock.calls.at(-1)?.[1]).toMatchObject({ data: { createdBy: "user-Teacher" } });
	});

	it("does not let owners give their account away", async () => {
		expect(await status("Student", "PATCH", "/accounts/account-of-user-Student", { firstName: "ก", userId: NOT_MINE })).toBe(200);
		const { data } = writes.mock.calls.at(-1)?.[1] as { data: object };
		expect(data).toEqual(expect.not.objectContaining({ userId: NOT_MINE }));
	});

	it("lets an admin through", async () => {
		expect(await status("Admin", "GET", "/accounts")).toBe(200);
		expect((await status("Admin", "DELETE", `/students/${NOT_MINE}`)) < 500).toBe(true);
		expect((await status("Admin", "DELETE", `/reportCheckIn/${NOT_MINE}`)) < 300).toBe(true);
	});

	describe("role permissions", () => {
		// ตัวบริการเยี่ยมบ้านเช็กห้องที่ปรึกษาเองอีกชั้น ที่นี่ทดสอบเฉพาะกฎของ route
		let createVisit: ReturnType<typeof spyOn>;
		beforeEach(() => {
			createVisit = spyOn(VisitService, "create").mockResolvedValue({} as never);
		});
		afterEach(() => createVisit.mockRestore());

		const update = (role: string, roles: unknown) => status(role, "PUT", "/permissions/roles", { roles });
		const visit = { studentKey: "s", studentId: "1", classroomId: "c", visitDate: "2026-12-29", images: ["a", "b", "c"] };
		const score = { studentId: "1", studentKey: "s", classroomId: "c", goodnessScore: 1, badnessScore: 1 };
		const day = "start-date/2026-12-29/end-date/2026-12-29/admin-daily-report";
		const SWITCHES: [string, string, string, string, unknown?][] = [
			["Teacher", "students.create", "POST", "/students/profile/s", { studentId: "1" }],
			["Teacher", "students.update", "PUT", "/students/profile/s", {}],
			["Teacher", "students.delete", "DELETE", "/students/s", undefined],
			["Teacher", "attendance.create", "POST", "/reportCheckIn", checkInBody("teacher-1")],
			["Teacher", "attendance.update", "PATCH", "/reportCheckIn/advised/daily-report", { present: [] }],
			["Teacher", "attendance.delete", "DELETE", "/reportCheckIn/mine", undefined],
			["Teacher", "activities.create", "POST", "/activity-check-in", checkInBody("teacher-1")],
			["Teacher", "activities.delete", "DELETE", "/activity-check-in/mine", undefined],
			["Teacher", "goodness.read", "GET", "/goodness-individual/6799", undefined],
			["Teacher", "goodness.create", "POST", "/goodness-individual", score],
			["Teacher", "goodness.delete", "DELETE", "/goodness-individual/mine", undefined],
			["Teacher", "badness.create", "POST", "/badness-individual", score],
			["Teacher", "badness.delete", "DELETE", "/badness-individual/mine", undefined],
			["Teacher", "visits.read", "GET", "/visits/teacher/students", undefined],
			["Teacher", "visits.create", "POST", "/visits", visit],
			["Teacher", "visits.update", "PUT", "/visits/v", visit],
			["Teacher", "teachers.delete", "DELETE", "/teachers/t", undefined],
			["Teacher", "departments.delete", "DELETE", "/departments/d", undefined],
			["Teacher", "history.read", "GET", "/audit-log", undefined],
			["Student", "goodness.read", "GET", "/goodness-individual/6701", undefined],
			["Student", "students.read", "GET", "/students/list", undefined],
			["Admin", "students.delete", "DELETE", "/students/s", undefined],
			["Admin", "attendance.all", "GET", `/reportCheckIn/${day}`, undefined],
			["Admin", "accounts.read", "GET", "/accounts", undefined],
			["Admin", "accounts.read", "GET", "/users", undefined],
			["Teacher", "accounts.read", "GET", "/users", undefined],
			["Admin", "programs.delete", "DELETE", "/programs/p", undefined],
			["Admin", "goodness.create", "POST", "/goodness-individual", score],
		];

		it.each(SWITCHES)("%s: %s decides %s %s", async (role, key, method, path, body) => {
			stored = { [role]: { [key]: false } };
			expect(await status(role, method, path, body)).toBe(403);
			stored = { [role]: { [key]: true } };
			expect(await status(role, method, path, body)).not.toBe(403);
		});

		it("leaves no route open to a role that has nothing", async () => {
			const nothing = Object.fromEntries(PERMISSIONS.map((key) => [key, false]));
			stored = { Admin: nothing, Teacher: nothing };
			for (const [route, rule] of Object.entries(ACCESS_POLICY)) {
				if (typeof rule !== "string" || !rule.includes(".")) continue;
				const [method, path] = route.split(" ");
				for (const role of ["Admin", "Teacher"]) {
					expect([route, [403, 422].includes(await status(role, method, path.replace(/:\w+/g, "x"), method === "GET" ? undefined : {}))]).toEqual([route, true]);
				}
			}
			expect(writes).not.toHaveBeenCalled();
		});

		it("needs ownership until records of everyone are allowed", async () => {
			const others: [string, string, unknown?][] = [
				["DELETE", `/goodness-individual/${NOT_MINE}`],
				["DELETE", `/reportCheckIn/${NOT_MINE}`],
				["PATCH", `/reportCheckIn/${NOT_MINE}/daily-report`, { present: [] }],
			];
			for (const [method, path, body] of others) expect(await status("Teacher", method, path, body)).toBe(403);
			stored = { Teacher: { "goodness.all": true, "attendance.all": true } };
			for (const [method, path, body] of others) expect(await status("Teacher", method, path, body)).not.toBe(403);
		});

		it("never lets another role reach an admin's account, or make one", async () => {
			stored = { Teacher: { "accounts.update": true, "teachers.create": true, "teachers.update": true } };
			expect(await status("Teacher", "PUT", "/users/update/password/user-Admin", { newPassword: "Abcdef12345!" })).toBe(403);
			expect(await status("Teacher", "PUT", "/users/update/password/name-Admin", { newPassword: "Abcdef12345!" })).toBe(403);
			expect(await status("Teacher", "PATCH", "/users/name-Admin", { status: "inactive" })).toBe(403);
			expect(await status("Teacher", "POST", "/users/user-Admin/reset-mfa", {})).toBe(403);
			expect(await status("Teacher", "POST", "/users/name-Admin/reset-mfa", {})).toBe(403);
			expect(await status("Teacher", "POST", "/users/student-Admin/reset-passkey", {})).toBe(403);
			expect(await status("Teacher", "POST", "/users/someone/reset-mfa", {})).not.toBe(403);
			const teacher = { username: "x", password: "y", firstName: "a", lastName: "b", role: "Admin" };
			expect((await status("Teacher", "POST", "/teachers", { user: { id: "u" }, teacher })) >= 400).toBe(true);
			expect(writes).not.toHaveBeenCalled();
		});

		it("is managed only by an admin, even with every permission off, and is logged", async () => {
			for (const role of ["Teacher", "Student", "Parent"]) {
				stored = { [role]: Object.fromEntries(PERMISSIONS.map((key) => [key, true])) };
				expect(await update(role, { Teacher: { "students.delete": true } })).toBe(403);
				expect(await status(role, "GET", "/permissions/roles")).toBe(403);
			}
			stored = { Admin: Object.fromEntries(PERMISSIONS.map((key) => [key, false])) };
			audits.mockClear();
			expect(await update("Admin", { Teacher: { "students.delete": true } })).toBe(200);
			expect(await status("Teacher", "DELETE", "/students/s")).not.toBe(403);
			const entry = audits.mock.calls.map(([{ data }]) => data).find(({ action }) => action === "UPDATE_PERMISSIONS");
			expect(entry).toMatchObject({
				createdBy: "name-Admin",
				fieldName: "Teacher.students.delete",
				oldValue: '{"Teacher.students.delete":"ปิด"}',
				newValue: '{"Teacher.students.delete":"เปิด"}',
			});
		});

		it("refuses what does not exist, and ignores it when stored", async () => {
			expect(await update("Admin", { Teacher: { "nothing.read": true } })).toBe(400);
			expect(await update("Admin", { Nobody: { "students.read": true } })).toBe(400);
			expect(await update("Admin", { Student: { "attendance.create": true } })).toBe(400);
			stored = { Teacher: { "nothing.read": true, "students.delete": "yes" } };
			const { role, permissions } = await call("Teacher", "GET", "/permissions")
				.then((res) => res.json() as Promise<{ data?: { role: string; permissions: Record<string, boolean> }; role: string; permissions: Record<string, boolean> }>)
				.then((json) => json.data ?? json);
			expect(role).toBe("Teacher");
			expect(permissions["nothing.read"]).toBeUndefined();
			expect(permissions["students.delete"]).toBe(false);
		});
	});

	it("does not register an admin", async () => {
		expect(await status(null, "POST", "/auth/register", { username: "x", password: "y", role: "Admin" })).toBe(403);
		expect(writes).not.toHaveBeenCalled();
	});
});
