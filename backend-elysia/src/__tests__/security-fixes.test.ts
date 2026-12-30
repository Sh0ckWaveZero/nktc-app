import { beforeEach, describe, expect, it, mock } from "bun:test";

const mockState = {
	teachers: new Map<string, { id: string; userId: string | null }>(),
	accounts: new Map<string, { id: string; userId: string; idCard: string | null }>(),
	updatedAccounts: [] as Array<{ where: unknown; data: Record<string, unknown> }>,
	updatedTeachers: [] as Array<{ where: unknown; data: Record<string, unknown> }>,
	deletedClassrooms: [] as unknown[],
	createdClassrooms: [] as unknown[],
	students: [] as Array<Record<string, unknown>>,
};

const prismaMock = {
	teacher: {
		findUnique: async ({ where }: { where: { id: string } }) => mockState.teachers.get(where.id) ?? null,
		update: async (args: { where: unknown; data: Record<string, unknown> }) => {
			mockState.updatedTeachers.push(args);
			return { id: "t1" };
		},
	},
	account: {
		findUnique: async ({ where }: { where: { id?: string; userId?: string } }) => {
			if (where.id) return mockState.accounts.get(where.id) ?? null;
			return [...mockState.accounts.values()].find((a) => a.userId === where.userId) ?? null;
		},
		findMany: async () => [...mockState.accounts.values()],
		update: async (args: { where: unknown; data: Record<string, unknown> }) => {
			mockState.updatedAccounts.push(args);
			return args.data;
		},
	},
	teacherOnClassroom: {
		deleteMany: async (args: unknown) => {
			mockState.deletedClassrooms.push(args);
			return { count: 0 };
		},
		createMany: async (args: unknown) => {
			mockState.createdClassrooms.push(args);
			return { count: 0 };
		},
	},
	user: {
		findMany: async () => [{ id: "u-stu-1" }],
		update: async () => ({}),
	},
	student: {
		findMany: async () => mockState.students,
		count: async () => mockState.students.length,
	},
	$transaction: async (fn: (tx: typeof prismaMock) => unknown) => fn(prismaMock),
};

mock.module("@/libs/prisma", () => ({ prisma: prismaMock, unscopedPrisma: prismaMock }));
mock.module("@/infrastructure/logging", () => {
	const logger = { info: () => {}, warn: () => {}, error: () => {}, debug: () => {} };
	return { logger, createLogger: () => logger };
});

const { TeacherService } = await import("@/modules/teachers/service");
const { AccountService } = await import("@/modules/accounts/service");
const { StudentService } = await import("@/modules/students/service");
const { ForbiddenError } = await import("@/libs/errors");

describe("security fixes regression tests", () => {
	beforeEach(() => {
		mockState.teachers.clear();
		mockState.accounts.clear();
		mockState.updatedAccounts = [];
		mockState.updatedTeachers = [];
		mockState.deletedClassrooms = [];
		mockState.createdClassrooms = [];
		mockState.students = [];
	});

	it("blocks TeacherService.update from modifying another user's account", async () => {
		mockState.teachers.set("t1", { id: "t1", userId: "u1" });
		mockState.accounts.set("acc-admin", { id: "acc-admin", userId: "u-admin", idCard: "1234567890123" });

		await expect(
			TeacherService.update("t1", {
				user: { id: "u1" },
				teacher: { id: "t1", jobTitle: "ครู" },
				account: { id: "acc-admin", firstName: "Hacked" },
			}),
		).rejects.toBeInstanceOf(ForbiddenError);

		expect(mockState.updatedAccounts).toHaveLength(0);
	});

	it("allows TeacherService.update only on the teacher's own linked account", async () => {
		mockState.teachers.set("t1", { id: "t1", userId: "u1" });
		mockState.accounts.set("acc-u1", { id: "acc-u1", userId: "u1", idCard: "1234567890123" });

		await TeacherService.update("t1", {
			user: { id: "u1" },
			teacher: { id: "t1", jobTitle: "ครู" },
			account: { id: "acc-u1", firstName: "Updated" },
		});

		expect(mockState.updatedAccounts).toHaveLength(1);
		expect(mockState.updatedAccounts[0].where).toEqual({ userId: "u1" });
	});

	it("prevents mass assignment of userId and classroomIds in TeacherService.updateProfile", async () => {
		mockState.teachers.set("t1", { id: "t1", userId: "u1" });

		await TeacherService.updateProfile("t1", {
			teacher: { id: "t1", jobTitle: "ครู", userId: "u-victim", classroomIds: ["room-secret"] },
			account: { firstName: "Safe", userId: "u-victim" },
		});

		expect(mockState.updatedAccounts[0].data).not.toHaveProperty("userId");
		expect(mockState.updatedTeachers[0].data).not.toHaveProperty("userId");
		expect(mockState.updatedTeachers[0].data).not.toHaveProperty("classroomIds");
	});

	it("masks idCard in AccountService.getAll and non-self getById", async () => {
		mockState.accounts.set("acc-1", { id: "acc-1", userId: "u1", idCard: "1234567890123" });
		mockState.accounts.set("acc-2", { id: "acc-2", userId: "u2", idCard: "AB1234567" });

		const all = await AccountService.getAll();
		expect(all[0].idCard).toBe("x-xxxx-xxxxx-x-23");
		expect(all[1].idCard).toBe("*******67");

		const other = await AccountService.getById("acc-1", { userId: "u2", isAdmin: false });
		expect(other.idCard).toBe("x-xxxx-xxxxx-x-23");

		const self = await AccountService.getById("acc-1", { userId: "u1", isAdmin: false });
		expect(self.idCard).toBe("1234567890123");

		const admin = await AccountService.getById("acc-1", { userId: "u-admin", isAdmin: true });
		expect(admin.idCard).toBe("1234567890123");
	});

	it("masks non-13-digit idCard values in StudentService.getList", async () => {
		mockState.students = [
			{ id: "s1", studentId: "68001", user: { account: { idCard: "P98765432" } } },
			{ id: "s2", studentId: "68002", user: { account: { idCard: "1234567890123" } } },
		];

		const res = await StudentService.getList(0, 10);
		expect(res.data[0].user?.account?.idCard).toBe("*******32");
		expect(res.data[1].user?.account?.idCard).toBe("x-xxxx-xxxxx-x-23");
	});
});
