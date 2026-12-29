import { beforeEach, describe, expect, it, mock } from "bun:test";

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
const writes = mock(async (_name: string, _args: unknown) => ({}));

/** คืนค่าเท่าที่ policy ใช้ ส่วน query อื่นตอบว่าไม่พบ และนับทุกคำสั่งที่เขียนข้อมูล */
type Args = { where: Record<string, string> };
const answers: Record<string, (args: Args) => unknown> = {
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
		cache[name] ??= name === "$transaction" ? async (run: (tx: unknown) => unknown) => (typeof run === "function" ? run(prisma) : run) : model(name);
		return cache[name];
	},
});
mock.module("@/libs/prisma", () => ({ prisma }));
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
	return app.handle(
		new Request(`http://localhost/api${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }),
	);
};
const status = async (...args: Parameters<typeof call>) => (await call(...args)).status;

const routes = api.routes
	.filter(({ path }) => path !== "/api/health")
	.map(({ method, path }) => `${method} ${path.replace(/^\/api/, "").replace(/(.)\/$/, "$1")}`);
const checkInBody = (teacherId: string) => ({ teacherId, classroomId: "my-room", checkInDate: "2026-12-29" });

describe("access policy", () => {
	beforeEach(() => writes.mockClear());

	it("has a rule for every route, and no rule for a route that is gone", () => {
		expect(routes.filter((route) => !(route in ACCESS_POLICY))).toEqual([]);
		expect(Object.keys(ACCESS_POLICY).filter((key) => !routes.includes(key))).toEqual([]);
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

	it("keeps students and parents away from staff routes", async () => {
		for (const [route, rule] of Object.entries(ACCESS_POLICY)) {
			const [method, path] = route.split(" ");
			if (rule !== "staff" || method !== "GET") continue;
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

	it("does not register an admin", async () => {
		expect(await status(null, "POST", "/auth/register", { username: "x", password: "y", role: "Admin" })).toBe(403);
		expect(writes).not.toHaveBeenCalled();
	});
});
