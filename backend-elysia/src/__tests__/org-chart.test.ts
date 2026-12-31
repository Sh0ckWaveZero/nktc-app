import { describe, expect, it, mock } from "bun:test";

const mockUserGroupBy = mock(async () => [
	{ role: "Admin", _count: { _all: 4 } },
	{ role: "Teacher", _count: { _all: 135 } },
	{ role: "Student", _count: { _all: 1694 } },
]);

const mockTeacherFindMany = mock(async (_args?: { where?: Record<string, unknown> }) => [
	{
		id: "t-dir",
		adminPosition: "director",
		adminDivision: null,
		department: null,
		user: {
			role: "Executive",
			account: { title: "นาย", firstName: "ผู้อำนวยการ", lastName: "วิทยาลัย", avatar: null },
		},
	},
	{
		id: "t-dep",
		adminPosition: "deputy_director",
		adminDivision: "ฝ่ายวิชาการ",
		department: null,
		user: {
			role: "Teacher",
			account: { title: "นาง", firstName: "รอง", lastName: "วิชาการ", avatar: null },
		},
	},
	{
		id: "t-admin",
		adminPosition: "director",
		adminDivision: null,
		department: null,
		user: {
			role: "Admin",
			account: { title: "นาย", firstName: "แอดมิน", lastName: "ระบบ", avatar: null },
		},
	},
]);

const mockDepartmentFindMany = mock(async () => [
	{
		id: "d1",
		departmentId: "D01",
		name: "เทคโนโลยีสารสนเทศ",
		icon: null,
		status: "active",
		supervisorTeacher: {
			id: "t-dep",
			user: { role: "Teacher" },
		},
		headTeacher: {
			id: "t-head",
			jobTitle: "ข้าราชการ",
			user: {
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
	{
		id: "d2",
		departmentId: "D02",
		name: "แผนกทดสอบกรองแอดมิน",
		icon: null,
		status: "active",
		supervisorTeacher: {
			id: "t-admin",
			user: { role: "Admin" },
		},
		headTeacher: {
			id: "t-admin",
			jobTitle: "ข้าราชการ",
			user: {
				role: "Admin",
				account: { title: "นาย", firstName: "แอดมิน", lastName: "ลับ", avatar: null },
			},
		},
		_count: { teacher: 1, classroom: 0, student: 0, program: 0 },
		classroom: [],
	},
]);

const mockTeacherFindUnique = mock(async ({ where }: { where: { id: string } }) => {
	if (where.id === "t-head") return { id: "t-head", user: { role: "Teacher" } };
	if (where.id === "t-dep") return { id: "t-dep", user: { role: "Teacher" } };
	if (where.id === "t-admin") return { id: "t-admin", user: { role: "Admin" } };
	return null;
});

const mockTeacherUpdate = mock(async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => ({
	id: where.id,
	adminPosition: data.adminPosition,
	adminDivision: data.adminDivision,
	user: { account: { firstName: "รอง", lastName: "วิชาการ", avatar: null } },
}));

const mockDepartmentCreate = mock(async ({ data }: { data: Record<string, unknown> }) => ({
	id: "d-new",
	...data,
	_count: { teacher: 0, classroom: 0, student: 0, program: 0 },
}));

const mockPrisma = {
	user: { groupBy: mockUserGroupBy },
	department: {
		findMany: mockDepartmentFindMany,
		findFirst: mock(async () => null),
		create: mockDepartmentCreate,
	},
	teacher: {
		findMany: mockTeacherFindMany,
		findUnique: mockTeacherFindUnique,
		update: mockTeacherUpdate,
	},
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

	it("returns clean org chart from adminPosition without Admin accounts or sensitive identifiers", async () => {
		const chart = await DepartmentService.getOrgChart();
		expect(mockTeacherFindMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({
					adminPosition: { in: ["director", "deputy_director"] },
					user: { is: { role: { not: "Admin" } } },
				}),
			}),
		);
		expect(chart.executives).toEqual([
			{
				teacherId: "t-dir",
				name: "ผู้อำนวยการ วิทยาลัย",
				avatar: null,
				adminPosition: "director",
				adminDivision: null,
				departmentName: null,
			},
			{
				teacherId: "t-dep",
				name: "รอง วิชาการ",
				avatar: null,
				adminPosition: "deputy_director",
				adminDivision: "ฝ่ายวิชาการ",
				departmentName: null,
			},
		]);
		expect(chart.executives[0]).not.toHaveProperty("userId");
		expect(chart.executives[0]).not.toHaveProperty("username");
		expect(chart.executives[0]).not.toHaveProperty("role");
		expect(chart.departments[0].supervisorTeacherId).toBe("t-dep");
		expect(chart.departments[0].headTeacher?.name).toBe("หัวหน้า แผนก");
		expect(chart.departments[0].headTeacher).not.toHaveProperty("username");
		expect(chart.departments[0].levels).toEqual([
			{ levelName: "ปวช.", classroomCount: 1, studentCount: 100 },
			{ levelName: "ปวส.", classroomCount: 1, studentCount: 80 },
		]);
		expect(chart.departments[1].headTeacher).toBeNull();
		expect(chart.departments[1].supervisorTeacherId).toBeNull();
	});

	it("rejects assigning an Admin account or missing teacher as executive, head, or supervisor", async () => {
		await expect(
			DepartmentService.updateExecutivePosition("t-admin", { adminPosition: "director" }),
		).rejects.toThrow("ไม่สามารถกำหนดบัญชีผู้ดูแลระบบในผังบริหารได้");

		await expect(
			DepartmentService.create({ departmentId: "D99", name: "แผนกทดสอบ", headTeacherId: "missing-id" }),
		).rejects.toThrow("ไม่พบครูผู้สอนที่เลือกเป็นหัวหน้าแผนก");

		await expect(
			DepartmentService.create({ departmentId: "D99", name: "แผนกทดสอบ", supervisorTeacherId: "t-admin" }),
		).rejects.toThrow("ไม่สามารถเลือกบัญชีผู้ดูแลระบบเป็นผู้กำกับดูแลแผนกได้");
	});

	it("updates deputy director position and clears division when promoting to director", async () => {
		const deputy = await DepartmentService.updateExecutivePosition("t-dep", {
			adminPosition: "deputy_director",
			adminDivision: " ฝ่ายแผนงาน ",
		});
		expect(deputy.adminPosition).toBe("deputy_director");
		expect(deputy.adminDivision).toBe("ฝ่ายแผนงาน");

		const director = await DepartmentService.updateExecutivePosition("t-dep", {
			adminPosition: "director",
			adminDivision: "ฝ่ายแผนงาน",
		});
		expect(director.adminDivision).toBeNull();
	});
});
