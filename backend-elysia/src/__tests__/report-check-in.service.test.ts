import { beforeEach, describe, expect, it, mock } from "bun:test";

const mockPrisma = {
	classroom: { findMany: mock() },
	student: { count: mock(), findMany: mock() },
	activityCheckInReport: { findMany: mock() },
 reportCheckIn: { findMany: mock(), findFirst: mock() },
	user: { findFirst: mock() },
};

mock.module("@/libs/prisma", () => ({ prisma: mockPrisma }));

const { ReportCheckInService } = await import("@/modules/report-check-in/service");

const record = (day: string, statuses: Record<string, string[]>) => ({
	checkInDate: new Date(`${day}T00:00:00.000Z`),
	createdBy: null,
	present: [],
	absent: [],
	late: [],
	leave: [],
	internship: [],
	...statuses,
});

const reportFor = async (records: ReturnType<typeof record>[], start: string, end: string) => {
	mockPrisma.reportCheckIn.findMany.mockResolvedValue(records);
	const { checkIn } = await ReportCheckInService.getByDateRange(start, end);
	return checkIn[0];
};

describe("ReportCheckInService.getByDateRange", () => {
	beforeEach(() => {
		mockPrisma.classroom.findMany.mockResolvedValue([
			{ id: "room-1", _count: { student: 2 }, name: "ปวช.1/1", level: null, department: null, program: null },
		]);
		mockPrisma.student.count.mockResolvedValue(2);
  mockPrisma.reportCheckIn.findFirst.mockResolvedValue(null);
	});

	it("counts every school day a student was checked in", async () => {
		const row = await reportFor(
			[
				record("2026-06-05", { absent: ["s1"] }),
				record("2026-06-04", { present: ["s1"] }),
				record("2026-06-03", { present: ["s1"] }),
				record("2026-06-02", { present: ["s1"] }),
				record("2026-06-01", { present: ["s1"] }),
			],
			"2026-06-01",
			"2026-06-05",
		);

		expect(row).toMatchObject({ present: 4, presentPercent: 80, absent: 1, absentPercent: 20, total: 5 });
	});

	it("counts a student once when two teachers checked the same day, using the newest record", async () => {
		const row = await reportFor(
			[
				record("2026-06-01", { late: ["s1"] }),
				record("2026-06-01", { absent: ["s1"], present: ["s2"] }),
			],
			"2026-06-01",
			"2026-06-05",
		);

		expect(row).toMatchObject({ late: 1, absent: 0, present: 1, total: 2 });
		expect(mockPrisma.reportCheckIn.findMany.mock.lastCall?.[0].orderBy).toEqual([
			{ checkInDate: "desc" },
			{ updatedAt: "desc" },
		]);
	});

	it("keeps single-day totals equal to the number of students", async () => {
		const row = await reportFor(
			[record("2026-06-01", { present: ["s1"], leave: ["s2"] })],
			"2026-06-01",
			"2026-06-01",
		);

		expect(row).toMatchObject({ present: 1, presentPercent: 50, leave: 1, leavePercent: 50, total: 2 });
	});
});
describe("ReportCheckInService.getRoomEntries", () => {
 it("matches the newest daily status and preserves repeated dates", async () => {
  mockPrisma.student.findMany.mockResolvedValue([{id:"s1", studentId:"100",user:null}]);
  mockPrisma.reportCheckIn.findMany.mockResolvedValue([
   record("2026-06-02",{present:["s1"]}),record("2026-06-02",{absent:["s1"]}),record("2026-06-01",{present:["s1"]})
  ]);
  const args=["room-1","2026-06-01","2026-06-02"] as const;
  expect(await ReportCheckInService.getRoomEntries(...args,"absent")).toHaveLength(0);
  expect((await ReportCheckInService.getRoomEntries(...args,"present")).map(row=>row.date)).toEqual(["2026-06-02","2026-06-01"]);
 });
 it("keeps activity entries separate by type",async()=>{
  mockPrisma.student.findMany.mockResolvedValue([]);
  mockPrisma.activityCheckInReport.findMany.mockResolvedValue([record("2026-06-01",{absent:["s1"]})]);
  expect(await ReportCheckInService.getRoomEntries("room-1","2026-06-01","2026-06-01","absent","SCOUT")).toHaveLength(1);
  expect(mockPrisma.activityCheckInReport.findMany.mock.lastCall?.[0].where.activityType).toBe("SCOUT");
 });
});