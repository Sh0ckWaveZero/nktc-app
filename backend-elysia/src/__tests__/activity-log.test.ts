import { readdir } from "node:fs/promises";
import { beforeEach, describe, expect, it, mock } from "bun:test";

process.env.JWT_SECRET = "test-jwt-secret-minimum-32-chars!!";

const auditCreate = mock();
const studentFind = mock();
const userFind = mock();
const studentList = mock();
const checkInFind = mock();

mock.module("@/libs/prisma", () => ({
	prisma: {
		auditLog: { create: auditCreate },
		student: { findUnique: studentFind, findMany: studentList },
		reportCheckIn: { findUnique: checkInFind },
		user: { findUnique: userFind },
	},
}));

const { Elysia } = await import("elysia");
const { jwt } = await import("@elysiajs/jwt");
const { authGuard } = await import("@/middleware/auth");
const { errorHandler } = await import("@/plugins/error-handler");
const { responsePlugin } = await import("@/plugins/response");
const { NotFoundError } = await import("@/libs/errors");
const { activityLog, activityKeys, UNRECORDED_ROUTES } = await import("@/middleware/activity-log");

let deleted = false;
let firstName = "สมชาย";
const students = new Elysia({ prefix: "/students" }).use(authGuard).guard({}, (app) =>
	app
		.get("/:id", () => ({ ok: true }))
		.put("/profile/:id", ({ params: { id } }) => {
			if (id === "missing") throw new NotFoundError("no student");
			if (id === "rename") firstName = "สมศักดิ์";
			return { id };
		})
		.delete("/:id", () => {
			deleted = true;
			return null;
		}),
);
let present = ["s1"];
const checkIns = new Elysia({ prefix: "/reportCheckIn" }).use(authGuard).guard({}, (app) =>
	app.patch("/:id/daily-report", () => {
		present = ["s1", "s2"];
		return { ok: true };
	}),
);
// ต่อแบบเดียวกับ src/index.ts
const app = new Elysia()
	.use(errorHandler)
	.use(responsePlugin)
	.group("/api", (api) => api.use(activityLog).use(students).use(checkIns));

const call = async (method: string, path: string) => {
	const token = await new Elysia()
		.use(jwt({ name: "jwt", secret: process.env.JWT_SECRET! }))
		.get("/", ({ jwt }) => jwt.sign({ sub: "u-activity" }))
		.handle(new Request("http://localhost/"))
		.then((res) => res.text());
	return app.handle(
		new Request(`http://localhost/api${path}`, {
			method,
			headers: { Authorization: `Bearer ${token}`, "user-agent": "UA", "x-real-ip": "10.0.0.1" },
		}),
	);
};

describe("activity log", () => {
	beforeEach(() => {
		deleted = false;
		firstName = "สมชาย";
		auditCreate.mockReset();
		auditCreate.mockResolvedValue({});
		studentFind.mockReset();
		studentFind.mockImplementation(async () =>
			deleted
				? null
				: {
						studentId: "6701",
						user: { account: { title: "นาย", firstName, lastName: "ใจดี", idCard: `id-${firstName}` } },
					},
		);
		userFind.mockResolvedValue({ id: "u-activity", username: "t1", role: "Teacher", status: "active" });
	});

	it("records who edited which student", async () => {
		expect((await call("PUT", "/students/profile/s1")).status).toBe(200);
		expect(auditCreate).toHaveBeenCalledTimes(1);
		expect(auditCreate.mock.calls[0][0].data).toEqual({
			action: "UPDATE_STUDENT",
			model: "Student",
			recordId: "s1",
			detail: "นายสมชาย ใจดี (6701)",
			ipAddr: "10.0.0.1",
			browser: "UA",
			createdBy: "t1",
		});
	});

	it("records old and new values, but never the value of a private field", async () => {
		await call("PUT", "/students/profile/rename");
		const { data } = auditCreate.mock.calls[0][0];
		expect(data.fieldName).toBe("firstName,idCard");
		expect(JSON.parse(data.oldValue)).toEqual({ firstName: "สมชาย" });
		expect(JSON.parse(data.newValue)).toEqual({ firstName: "สมศักดิ์" });
	});

	it("records which student's attendance was changed", async () => {
		checkInFind.mockImplementation(async () => ({
			classroom: { name: "ปวช.1/1" },
			present,
			absent: ["s1", "s2"].filter((id) => !present.includes(id)),
			late: [],
			leave: [],
			internship: [],
		}));
		studentList.mockResolvedValue([
			{ id: "s1", studentId: "6701", user: { account: { title: "นาย", firstName: "ก", lastName: "ข" } } },
			{ id: "s2", studentId: "6702", user: { account: { title: "นาย", firstName: "ค", lastName: "ง" } } },
		]);
		expect((await call("PATCH", "/reportCheckIn/r1/daily-report")).status).toBe(200);
		const { data } = auditCreate.mock.calls[0][0];
		expect(data).toMatchObject({ action: "UPDATE_CHECK_IN", detail: "ปวช.1/1", fieldName: "นายค ง (6702)" });
		expect(JSON.parse(data.oldValue)).toEqual({ "นายค ง (6702)": "ขาด" });
		expect(JSON.parse(data.newValue)).toEqual({ "นายค ง (6702)": "มา" });
	});

	it("keeps the name of a deleted student", async () => {
		await call("DELETE", "/students/s1");
		expect(auditCreate.mock.calls[0][0].data).toMatchObject({
			action: "DELETE_STUDENT",
			detail: "นายสมชาย ใจดี (6701)",
		});
	});

	it("skips reads and failed changes", async () => {
		await call("GET", "/students/s1");
		expect((await call("PUT", "/students/profile/missing")).status).toBe(404);
		expect(auditCreate).not.toHaveBeenCalled();
	});

	it("does not fail the change when the log cannot be written", async () => {
		auditCreate.mockRejectedValue(new Error("db down"));
		expect((await call("PUT", "/students/profile/s1")).status).toBe(200);
	});

	it("covers every route that changes data, and only names routes that exist", async () => {
		const modules = `${import.meta.dir}/../modules`;
		const files = (await readdir(modules)).map((name) => Bun.file(`${modules}/${name}/index.ts`));
		// a module with only a service has no routes
		const sources = await Promise.all(files.map(async (file) => ((await file.exists()) ? file.text() : "")));
		const routes = new Set(
			sources.flatMap((source) => {
				const prefix = /prefix: "([^"]+)"/.exec(source)?.[1] ?? "";
				return [...source.matchAll(/\.(post|put|patch|delete)\(\s*"([^"]+)"/g)].map(
					([, method, path]) => `${method.toUpperCase()} ${`${prefix}${path}`.replace(/\/$/, "")}`,
				);
			}),
		);
		const known = [...activityKeys, ...UNRECORDED_ROUTES];
		expect(known.filter((key) => !routes.has(key))).toEqual([]);
		expect([...routes].filter((route) => !known.includes(route))).toEqual([]);
	});
});
