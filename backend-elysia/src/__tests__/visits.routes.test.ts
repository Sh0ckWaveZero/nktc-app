import { beforeEach, describe, expect, it, mock } from "bun:test";

process.env.JWT_SECRET = "test-jwt-secret-minimum-32-chars!!";

const mockVisitCreate = mock();

mock.module("@/libs/prisma", () => {
	const visitStudent = { findFirst: mock().mockResolvedValue(null), create: mockVisitCreate };
	return {
		prisma: {
			user: { findUnique: mock().mockResolvedValue({ id: "user-1", role: "Teacher", status: "active" }) },
			teacher: { findUnique: mock().mockResolvedValue({ id: "teacher-1" }) },
			teacherOnClassroom: { findMany: mock().mockResolvedValue([{ classroomId: "class-1" }]) },
			student: {
				findUnique: mock().mockResolvedValue({ id: "student-1", studentId: "S1", classroomId: "class-1" }),
			},
			$transaction: (run: (tx: unknown) => unknown) => run({ visitStudent }),
		},
	};
});

mock.module("@/infrastructure/logging", () => ({
	logger: { info: mock(), warn: mock(), error: mock(), debug: mock() },
	createLogger: () => ({ info: mock(), warn: mock(), error: mock(), debug: mock() }),
}));

const { Elysia } = await import("elysia");
const { jwt } = await import("@elysiajs/jwt");
const { errorHandler } = await import("@/plugins/error-handler");
const { visits } = await import("@/modules/visits");

const app = new Elysia().use(errorHandler).use(visits);

const signToken = async () => {
	const response = await new Elysia()
		.use(jwt({ name: "jwt", secret: process.env.JWT_SECRET! }))
		.get("/sign", ({ jwt }) => jwt.sign({ sub: "user-1", username: "teacher", roles: "Teacher" }))
		.handle(new Request("http://localhost/sign"));
	return response.text();
};

const post = async (body: unknown) =>
	app.handle(
		new Request("http://localhost/visits/sdq-assessments", {
			method: "POST",
			headers: { "content-type": "application/json", authorization: `Bearer ${await signToken()}` },
			body: JSON.stringify(body),
		}),
	);

describe("POST /visits/sdq-assessments", () => {
	beforeEach(() => {
		mockVisitCreate.mockReset();
		mockVisitCreate.mockResolvedValue({ id: "visit-1" });
	});

	it("stores the nested answers, scores and classifications untouched", async () => {
		const assessment = {
			assessmentDate: "2026-12-27",
			assessedBy: "user-1",
			version: "teacher-thai-v1",
			answers: { "1": 1, "2": 0, "25": 2 },
			scores: { totalDifficulty: 20, prosocial: 5 },
			classifications: { totalDifficulty: "abnormal", prosocial: "normal" },
		};

		const response = await post({ studentKey: "student-1", assessment });

		expect(response.status).toBe(201);
		expect(mockVisitCreate.mock.calls[0]?.[0].data.visitDetail).toEqual({
			sdqAssessments: [expect.objectContaining({ ...assessment, id: expect.any(String) })],
		});
	});

	it("rejects a request without an assessment", async () => {
		expect((await post({ studentKey: "student-1" })).status).toBeGreaterThanOrEqual(400);
		expect(mockVisitCreate).not.toHaveBeenCalled();
	});
});
