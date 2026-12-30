import { beforeEach, describe, expect, it, mock } from "bun:test";

const mockTeacherFindMany = mock();
const mockTeacherFindUnique = mock();
const mockTeacherOnClassroomFindMany = mock();
const mockStudentFindMany = mock();
const mockStudentFindUnique = mock();
const mockVisitFindMany = mock();
const mockVisitFindFirst = mock();
const mockVisitFindUnique = mock();
const mockVisitCreate = mock();
const mockVisitUpdate = mock();

const mockTransaction = mock();

mock.module("@/libs/prisma", () => ({
	prisma: {
		$transaction: mockTransaction,
		teacher: {
			findMany: mockTeacherFindMany,
			findUnique: mockTeacherFindUnique,
		},
		teacherOnClassroom: {
			findMany: mockTeacherOnClassroomFindMany,
		},
		student: {
			findMany: mockStudentFindMany,
			findUnique: mockStudentFindUnique,
		},
		visitStudent: {
			findMany: mockVisitFindMany,
			findFirst: mockVisitFindFirst,
			findUnique: mockVisitFindUnique,
			create: mockVisitCreate,
			update: mockVisitUpdate,
		},
	},
}));

mock.module("@/infrastructure/logging", () => ({
	logger: { info: mock(), warn: mock(), error: mock(), debug: mock() },
	createLogger: () => ({ info: mock(), warn: mock(), error: mock(), debug: mock() }),
}));

const { VisitService } = await import("@/modules/visits/service");
const { BadRequestError, ForbiddenError } = await import("@/libs/errors");

describe("VisitService", () => {
	beforeEach(() => {
		for (const fn of [
			mockTeacherFindMany,
			mockTeacherFindUnique,
			mockTeacherOnClassroomFindMany,
			mockStudentFindMany,
			mockStudentFindUnique,
			mockVisitFindMany,
			mockVisitFindFirst,
			mockVisitFindUnique,
			mockVisitCreate,
			mockVisitUpdate,
		]) {
			fn.mockReset();
		}

		mockTeacherFindUnique.mockResolvedValue({ id: "teacher-1" });
		mockTeacherOnClassroomFindMany.mockResolvedValue([{ classroomId: "class-1" }]);
		mockTeacherFindMany.mockResolvedValue([]);
		mockStudentFindMany.mockResolvedValue([]);
		mockVisitFindMany.mockResolvedValue([]);
		mockVisitFindFirst.mockResolvedValue(null);
		mockTransaction.mockReset();
		mockTransaction.mockImplementation((run: (tx: unknown) => unknown) =>
			run({
				visitStudent: { findFirst: mockVisitFindFirst, create: mockVisitCreate, update: mockVisitUpdate },
			}),
		);
	});

	it("scopes VisitService.getAll to advisor classrooms unless canReadAll is true", async () => {
		await VisitService.getAll({}, { userId: "user-1", canReadAll: false });
		expect(mockVisitFindMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: { classroomId: { in: ["class-1"] } },
			}),
		);

		mockVisitFindMany.mockClear();
		await expect(
			VisitService.getAll({ classroomId: "class-2" }, { userId: "user-1", canReadAll: false }),
		).rejects.toBeInstanceOf(ForbiddenError);
		expect(mockVisitFindMany).not.toHaveBeenCalled();

		await VisitService.getAll({ classroomId: "class-2" }, { userId: "admin-1", canReadAll: true });
		expect(mockVisitFindMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: { classroomId: "class-2" },
			}),
		);
	});

	it("aggregates admin visit summary by advisor classrooms with recorded and total students", async () => {
		mockVisitFindMany.mockResolvedValueOnce([
			{
				id: "visit-1",
				studentKey: "student-1",
				visitDate: new Date("2026-05-18T00:00:00.000Z"),
				createdAt: new Date("2026-05-21T08:30:00.000Z"),
				updatedAt: new Date("2026-05-21T08:30:00.000Z"),
				createdBy: "user-1",
				images: ["img-1", "img-2", "img-3"],
				classroom: {
					id: "class-1",
					name: "ปวช.1/1",
					departmentId: "dep-1",
					department: {
						id: "dep-1",
						name: "เทคโนโลยีคอมพิวเตอร์",
					},
					_count: { student: 10 },
				},
			},
			{
				id: "visit-2",
				studentKey: "student-2",
				visitDate: new Date("2026-05-10T00:00:00.000Z"),
				createdAt: new Date("2026-05-22T09:15:00.000Z"),
				updatedAt: new Date("2026-05-22T09:15:00.000Z"),
				createdBy: "user-1",
				images: ["img-4", "img-5", "img-6"],
				classroom: {
					id: "class-2",
					name: "ปวช.1/2",
					departmentId: "dep-1",
					department: {
						id: "dep-1",
						name: "เทคโนโลยีคอมพิวเตอร์",
					},
					_count: { student: 12 },
				},
			},
		]);

		mockTeacherFindMany.mockResolvedValueOnce([
			{
				id: "teacher-1",
				userId: "user-1",
				department: {
					id: "dep-1",
					name: "เทคโนโลยีคอมพิวเตอร์",
				},
				user: {
					username: "teacher1",
					account: {
						title: "นาย",
						firstName: "ทดสอบ",
						lastName: "โอเค",
						avatar: null,
					},
				},
			},
		]);

		mockTeacherOnClassroomFindMany.mockResolvedValueOnce([
			{
				teacherId: "teacher-1",
				classroom: {
					id: "class-1",
					name: "ปวช.1/1-ช่างเทคนิคคอมพิวเตอร์",
					departmentId: "dep-1",
					department: {
						id: "dep-1",
						name: "เทคโนโลยีคอมพิวเตอร์",
					},
					_count: { student: 10 },
				},
			},
			{
				teacherId: "teacher-1",
				classroom: {
					id: "class-2",
					name: "ปวช.1/2-ช่างเทคนิคคอมพิวเตอร์",
					departmentId: "dep-1",
					department: {
						id: "dep-1",
						name: "เทคโนโลยีคอมพิวเตอร์",
					},
					_count: { student: 12 },
				},
			},
		]);

		const result = await VisitService.getAdminVisitSummaryReport({});

		expect(result).toEqual([
			{
				id: "นายทดสอบ โอเค:เทคโนโลยีคอมพิวเตอร์:ปวช.1/1-ช่างเทคนิคคอมพิวเตอร์, ปวช.1/2-ช่างเทคนิคคอมพิวเตอร์",
				teacherName: "นายทดสอบ โอเค",
				visitDate: "2026-05-22",
				latestRecordedAt: "2026-05-22",
				departmentName: "เทคโนโลยีคอมพิวเตอร์",
				classroomName: "ปวช.1/1-ช่างเทคนิคคอมพิวเตอร์, ปวช.1/2-ช่างเทคนิคคอมพิวเตอร์",
				recordedStudentCount: 2,
				studentCount: 22,
			},
		]);
	});

	it("ignores visit rows created by teachers who are not assigned as advisor teachers", async () => {
		mockVisitFindMany.mockResolvedValueOnce([
			{
				id: "visit-1",
				studentKey: "student-1",
				visitDate: new Date("2026-05-18T00:00:00.000Z"),
				createdAt: new Date("2026-05-21T08:30:00.000Z"),
				updatedAt: new Date("2026-05-21T08:30:00.000Z"),
				createdBy: "user-1",
				images: ["img-1", "img-2", "img-3"],
				classroom: {
					id: "class-1",
					name: "ปวส.2/4-ไฟฟ้า (ม.6)",
					departmentId: "dep-1",
					department: {
						id: "dep-1",
						name: "ไฟฟ้า",
					},
					_count: { student: 20 },
				},
			},
			{
				id: "visit-2",
				studentKey: "student-2",
				visitDate: new Date("2026-05-18T00:00:00.000Z"),
				createdAt: new Date("2026-05-22T08:30:00.000Z"),
				updatedAt: new Date("2026-05-22T08:30:00.000Z"),
				createdBy: "user-2",
				images: ["img-4", "img-5", "img-6"],
				classroom: {
					id: "class-2",
					name: "ปวส.2/5-ไฟฟ้า (ม.6)",
					departmentId: "dep-1",
					department: {
						id: "dep-1",
						name: "ไฟฟ้า",
					},
					_count: { student: 23 },
				},
			},
		]);

		mockTeacherFindMany.mockResolvedValueOnce([
			{
				id: "teacher-1",
				userId: "user-1",
				department: {
					id: "dep-1",
					name: "ไฟฟ้า",
				},
				user: {
					username: "teacher1",
					account: {
						title: "นาง",
						firstName: "กรรณิกา",
						lastName: "สายสิญจน์",
						avatar: null,
					},
				},
			},
			{
				id: "teacher-2",
				userId: "user-2",
				department: {
					id: "dep-1",
					name: "ไฟฟ้า",
				},
				user: {
					username: "teacher2",
					account: {
						title: "นาย",
						firstName: "ไม่ใช่",
						lastName: "ที่ปรึกษา",
						avatar: null,
					},
				},
			},
		]);

		mockTeacherOnClassroomFindMany.mockResolvedValueOnce([
			{
				teacherId: "teacher-1",
				classroom: {
					id: "class-1",
					name: "ปวส.2/4-ไฟฟ้า (ม.6)",
					departmentId: "dep-1",
					department: {
						id: "dep-1",
						name: "ไฟฟ้า",
					},
					_count: { student: 20 },
				},
			},
		]);

		const result = await VisitService.getAdminVisitSummaryReport({});

		expect(result).toEqual([
			{
				id: "นางกรรณิกา สายสิญจน์:ไฟฟ้า:ปวส.2/4-ไฟฟ้า (ม.6)",
				teacherName: "นางกรรณิกา สายสิญจน์",
				visitDate: "2026-05-21",
				latestRecordedAt: "2026-05-21",
				departmentName: "ไฟฟ้า",
				classroomName: "ปวส.2/4-ไฟฟ้า (ม.6)",
				recordedStudentCount: 1,
				studentCount: 20,
			},
		]);
	});

	it("returns only assigned classroom students with latest visit status", async () => {
		mockStudentFindMany.mockResolvedValueOnce([
			{
				id: "student-1",
				studentId: "67001",
				classroomId: "class-1",
				classroom: { id: "class-1", name: "ปวช.1/1" },
				user: {
					username: "student1",
					account: {
						title: "นาย",
						firstName: "ต้น",
						lastName: "กล้า",
						avatar: null,
					},
				},
			},
		]);
		mockVisitFindMany.mockResolvedValueOnce([
			{
				id: "visit-1",
				studentKey: "student-1",
				visitDate: new Date("2026-05-20T00:00:00.000Z"),
				visitNo: 1,
				academicYear: "2569",
				images: ["img-1", "img-2", "img-3"],
				visitDetail: { note: "ok", sdqAssessments: null },
				visitMap: null,
			},
		]);

		const result = await VisitService.getTeacherStudentVisits("user-1", {});

		expect(result).toEqual([
			{
				id: "student-1",
				studentKey: "student-1",
				studentId: "67001",
				fullName: "นายต้น กล้า",
				classroomId: "class-1",
				classroomName: "ปวช.1/1",
				visitId: "visit-1",
				visitDate: new Date("2026-05-20T00:00:00.000Z"),
				visitNo: 1,
				academicYear: "2569",
				visitStatus: "recorded",
				images: ["img-1", "img-2", "img-3"],
				visitDetail: { note: "ok", sdqAssessments: null },
				visitMap: null,
			},
		]);
	});

	it("creates a visit with visitNo 1 for an advisor student", async () => {
		mockStudentFindUnique.mockResolvedValueOnce({
			id: "student-1",
			studentId: "67001",
			classroomId: "class-1",
		});
		mockVisitCreate.mockResolvedValueOnce({ id: "visit-1" });

		const payload = {
			studentKey: "student-1",
			studentId: "67001",
			classroomId: "class-1",
			visitDate: "2026-05-21",
			images: ["img-1", "img-2", "img-3"],
			academicYear: "2569",
		};

		const result = await VisitService.create("user-1", payload);

		expect(result as unknown).toEqual({ id: "visit-1" });
		expect(mockVisitCreate).toHaveBeenCalledWith(
			expect.objectContaining({
				data: expect.objectContaining({
					studentKey: "student-1",
					studentId: "67001",
					classroomId: "class-1",
					visitNo: 1,
					images: ["img-1", "img-2", "img-3"],
					createdBy: "user-1",
					updatedBy: "user-1",
				}),
			}),
		);
	});

	it("rejects visit save when teacher does not own the classroom", async () => {
		await expect(
			VisitService.create("user-1", {
				studentKey: "student-1",
				studentId: "67001",
				classroomId: "class-2",
				visitDate: "2026-05-21",
				images: ["img-1", "img-2", "img-3"],
			}),
		).rejects.toBeInstanceOf(ForbiddenError);
	});

	it("rejects visit save when image count is not exactly three", async () => {
		await expect(
			VisitService.create("user-1", {
				studentKey: "student-1",
				studentId: "67001",
				classroomId: "class-1",
				visitDate: "2026-05-21",
				images: ["img-1", "img-2"],
			}),
		).rejects.toBeInstanceOf(BadRequestError);
	});

	describe("SDQ assessments", () => {
		const first = { assessmentDate: "2026-06-01T03:00:00.000Z", assessedBy: "user-1" };
		const second = { assessmentDate: "2026-11-01T03:00:00.000Z", assessedBy: "user-1" };
		const student = { id: "student-1", studentId: "S1", classroomId: "class-1" };

		it("appends to what is stored instead of what the client last loaded", async () => {
			mockStudentFindUnique.mockResolvedValue(student);
			mockVisitFindFirst.mockResolvedValue({
				id: "visit-1",
				visitDetail: { mapData: { landmark: "wat" }, sdqAssessments: [first] },
			});

			await VisitService.addSdqAssessment("user-1", { studentKey: "student-1", assessment: second });

			expect(mockVisitCreate).not.toHaveBeenCalled();
			const { data } = mockVisitUpdate.mock.calls[0]?.[0] as {
				data: { visitDetail: { mapData: Record<string, unknown>; sdqAssessments: Record<string, unknown>[] }; updatedBy: string };
			};
			expect(data.updatedBy).toBe("user-1");
			expect(data.visitDetail.mapData).toEqual({ landmark: "wat" });
			expect(data.visitDetail.sdqAssessments[0]).toEqual(first);
			expect(data.visitDetail.sdqAssessments[1]).toEqual(
				expect.objectContaining({ ...second, id: expect.any(String) }),
			);
		});

		it("does not invent a home visit date for a student who was only assessed", async () => {
			mockStudentFindUnique.mockResolvedValue(student);

			await VisitService.addSdqAssessment("user-1", { studentKey: "student-1", assessment: first });

			const { data } = mockVisitCreate.mock.calls[0]?.[0] as { data: Record<string, unknown> };
			expect(data.visitDate).toBeNull();
			expect(data.images).toEqual([]);
			expect(data.visitDetail).toEqual({
				sdqAssessments: [expect.objectContaining({ ...first, id: expect.any(String) })],
			});
		});

		it("rejects an assessment from a teacher who does not advise the student", async () => {
			mockStudentFindUnique.mockResolvedValue({ ...student, classroomId: "class-2" });

			await expect(
				VisitService.addSdqAssessment("user-1", { studentKey: "student-1", assessment: first }),
			).rejects.toBeInstanceOf(ForbiddenError);
			expect(mockVisitCreate).not.toHaveBeenCalled();
		});

		it("keeps stored assessments when the visit form saves without them", async () => {
			mockVisitFindUnique.mockResolvedValue({
				id: "visit-1",
				studentKey: "student-1",
				studentId: "S1",
				classroomId: "class-1",
				academicYear: "2569",
				visitDetail: { sdqAssessments: [first] },
			});

			await VisitService.update("user-1", "visit-1", {
				studentKey: "student-1",
				studentId: "S1",
				classroomId: "class-1",
				visitDate: "2026-12-01",
				images: ["a", "b", "c"],
				visitDetail: { mapData: { landmark: "wat" } },
			});

			const { data } = mockVisitUpdate.mock.calls[0]?.[0] as { data: Record<string, unknown> };
			expect(data.visitDetail).toEqual({ mapData: { landmark: "wat" }, sdqAssessments: [first] });
		});

		it("lists each assessment once with the latest last across visits", async () => {
			mockStudentFindMany.mockResolvedValue([
				{ ...student, classroom: { name: "A" }, user: { username: "S1", account: null } },
			]);
			const visit = { studentKey: "student-1", visitDate: null, visitNo: 1, academicYear: "2569", images: [] };
			mockVisitFindMany.mockResolvedValue([
				{ ...visit, id: "visit-2", visitDetail: { sdqAssessments: [first, second] } },
				{ ...visit, id: "visit-1", visitDetail: { sdqAssessments: [first] } },
			]);

			const [row] = await VisitService.getTeacherStudentVisits("user-1", {});

			expect(row?.visitDetail.sdqAssessments).toEqual([first, second]);
		});

		it("keeps two identical assessments made on the same day while still dropping cross-visit copies", async () => {
			mockStudentFindMany.mockResolvedValue([
				{ ...student, classroom: { name: "A" }, user: { username: "S1", account: null } },
			]);
			const visit = { studentKey: "student-1", visitDate: null, visitNo: 1, academicYear: "2569", images: [] };
			const sameDay = { assessmentDate: "2026-06-01", assessedBy: "user-1" };
			const withIdA = { ...sameDay, id: "sdq-a" };
			const withIdB = { ...sameDay, id: "sdq-b" };
			mockVisitFindMany.mockResolvedValue([
				{ ...visit, id: "visit-2", visitDetail: { sdqAssessments: [withIdA, withIdB] } },
				{ ...visit, id: "visit-1", visitDetail: { sdqAssessments: [withIdA] } },
			]);

			const [withIdsRow] = await VisitService.getTeacherStudentVisits("user-1", {});
			expect(withIdsRow?.visitDetail.sdqAssessments).toEqual([withIdA, withIdB]);

			mockVisitFindMany.mockResolvedValue([
				{ ...visit, id: "visit-2", visitDetail: { sdqAssessments: [sameDay, sameDay] } },
			]);
			const [legacySameVisitRow] = await VisitService.getTeacherStudentVisits("user-1", {});
			expect(legacySameVisitRow?.visitDetail.sdqAssessments).toEqual([sameDay, sameDay]);
		});
	});
});
