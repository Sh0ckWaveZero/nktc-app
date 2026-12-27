import { beforeEach, describe, expect, it, mock } from "bun:test";

const mockPrisma = {
	classroom: { findMany: mock() },
	student: { count: mock() },
	reportCheckIn: { findMany: mock() },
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
			{ id: "room-1", name: "ปวช.1/1", level: null, department: null, program: null },
		]);
		mockPrisma.student.count.mockResolvedValue(2);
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
