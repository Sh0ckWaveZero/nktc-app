import { describe, expect, it, mock } from "bun:test";

const mockUserGroupBy = mock(async () => [
	{ role: "Admin", _count: { _all: 4 } },
	{ role: "Teacher", _count: { _all: 135 } },
	{ role: "Student", _count: { _all: 1694 } },
]);

const mockUserFindMany = mock(async (_args?: { where?: Record<string, unknown> }) => [
	{
		id: "u-dir",
		username: "director",
		role: "Executive",
		account: { title: "นาย", firstName: "ผู้อำนวยการ", lastName: "วิทยาลัย", avatar: null },
		teacher: { id: "t-dir", jobTitle: "ผู้อำนวยการ", department: null },
	},
	{
		id: "u-dep",
		username: "deputy",
		role: "Teacher",
		account: { title: "นาง", firstName: "รอง", lastName: "วิชาการ", avatar: null },
		teacher: { id: "t-dep", jobTitle: "รองผู้อำนวยการ", department: null },
	},
	{
		id: "u-admin",
		username: "admin-secret",
		role: "Admin",
		account: { title: "นาย", firstName: "แอดมิน", lastName: "ระบบ", avatar: null },
		teacher: { id: "t-admin", jobTitle: "ผู้อำนวยการ", department: null },
	},
]);

const mockDepartmentFindMany = mock(async () => [
	{
		id: "d1",
		departmentId: "D01",
		name: "เทคโนโลยีสารสนเทศ",
		icon: null,
		status: "active",
		headTeacher: {
			id: "t-head",
			jobTitle: "ข้าราชการ",
			user: {
				id: "u-head",
				username: "head-it",
				role: "Teacher",
				account: { title: "นาย", firstName: "หัวหน้า", lastName: "แผนก", avatar: null },
			},
		},
		_count: { teacher: 10, classroom: 6, student: 180, program: 2 },
		classroom: [
			{ id: "c1", name: "ปวช.1/1-IT", level: { levelName: "ปวช." }, _count: { student: 100 } },
			{ id: "c2", name: "ปวส.1/1-IT", level: { levelName: "ปวส." }, _count: { student: 80 } },
		],
	},
]);

const mockTeacherFindUnique = mock(async ({ where }: { where: { id: string } }) =>
	where.id === "t-head" ? { id: "t-head" } : null,
);

const mockDepartmentCreate = mock(async ({ data }: { data: Record<string, unknown> }) => ({
	id: "d-new",
	...data,
	_count: { teacher: 0, classroom: 0, student: 0, program: 0 },
}));

const mockPrisma = {
	user: { groupBy: mockUserGroupBy, findMany: mockUserFindMany },
	department: {
		findMany: mockDepartmentFindMany,
		findFirst: mock(async () => null),
		create: mockDepartmentCreate,
	},
	teacher: { findUnique: mockTeacherFindUnique },
	rolePermisssion: { findMany: mock(async () => []), findUnique: mock(async () => null) },
};

mock.module("@/libs/prisma", () => ({
	prisma: mockPrisma,
	unscopedPrisma: mockPrisma,
}));

const { PermissionService } = await import("@/modules/permissions/service");
const { DepartmentService } = await import("@/modules/departments/service");

describe("PermissionService.getRoleCounts and DepartmentService.getOrgChart", () => {
	it("returns counts for every active role including Executive and defaults missing roles to 0", async () => {
		const counts = await PermissionService.getRoleCounts();
		expect(counts).toEqual({
			Admin: 4,
			Executive: 0,
			Teacher: 135,
			Student: 1694,
			Parent: 0,
		});
	});

	it("returns ranked executives and departments with headTeacher without sensitive fields or admins", async () => {
		const chart = await DepartmentService.getOrgChart();
		expect(mockUserFindMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({ role: { not: "Admin" } }),
			}),
		);
		expect(chart.executives.map((item) => item.jobTitle)).toEqual(["ผู้อำนวยการ", "รองผู้อำนวยการ"]);
		expect(chart.executives.some((item) => item.role === "Admin" || item.username === "admin-secret")).toBe(false);
		expect(chart.executives[0]).not.toHaveProperty("idCard");
		expect(chart.executives[0]).not.toHaveProperty("phone");
		expect(chart.departments[0].headTeacher?.name).toBe("หัวหน้า แผนก");
		expect(chart.departments[0].studentCount).toBe(180);
		expect(chart.departments[0].levels).toEqual([
			{ levelName: "ปวช.", classroomCount: 1, studentCount: 100 },
			{ levelName: "ปวส.", classroomCount: 1, studentCount: 80 },
		]);
	});

	it("rejects assigning a non-existent teacher as department head", async () => {
		await expect(
			DepartmentService.create({ departmentId: "D99", name: "แผนกทดสอบ", headTeacherId: "missing-id" }),
		).rejects.toThrow("ไม่พบครูผู้สอนที่เลือกเป็นหัวหน้าแผนก");
	});
});
