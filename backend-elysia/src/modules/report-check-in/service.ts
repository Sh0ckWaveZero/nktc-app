import { prisma } from "@/libs/prisma";
import { BadRequestError } from "@/libs/errors";
import type { ReportCheckInModel } from "./model";
import { getBangkokDatePart, getBangkokDayRange } from "@/libs/date";

const ATTENDANCE_STATUSES = ["present", "absent", "late", "leave", "internship"] as const;
type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];
type AttendanceRecord = { checkInDate: Date | null } & Record<AttendanceStatus, string[]>;

// Two teachers can each check the same classroom on one day, so a student counts
// once per day. Records must be sorted newest first: the newest status wins.
const countStudentDays = (records: AttendanceRecord[], onEntry?: (id: string, date: string, status: AttendanceStatus) => void) => {
	const counts = { present: 0, absent: 0, late: 0, leave: 0, internship: 0 };
	const counted = new Set<string>();
	for (const record of records) {
		if (!record.checkInDate) continue;
		const day = getBangkokDatePart(record.checkInDate);
		for (const status of ATTENDANCE_STATUSES) {
			for (const studentId of record[status]) {
				const studentDay = `${day}:${studentId}`;
				if (counted.has(studentDay)) continue;
				counted.add(studentDay);
				counts[status] += 1;
				onEntry?.(studentId, day, status);
			}
		}
	}
	return counts;
};

export abstract class ReportCheckInService {
	/** รายชื่อนักเรียนตามสถานะ ใช้เกณฑ์นับเดียวกับรายงาน admin */
	static async getRoomEntries(classroomId: string, startDate: string, endDate: string, status: AttendanceStatus, activityType?: string) {
		const where = { classroomId, checkInDate: { gte: getBangkokDayRange(startDate).start, lte: getBangkokDayRange(endDate).end } };
		const entries: { id: string; date: string }[] = [];
		if (activityType) {
			if (status !== "present" && status !== "absent") return [];
			const records = await prisma.activityCheckInReport.findMany({
				where: { ...where, activityType },
				select: { checkInDate: true, present: true, absent: true },
				orderBy: [{ checkInDate: "desc" }, { updatedAt: "desc" }],
			});
			for (const record of records) {
				if (!record.checkInDate) continue;
				const date = getBangkokDatePart(record.checkInDate);
				for (const id of record[status]) entries.push({ id, date });
			}
		} else {
			const records = await prisma.reportCheckIn.findMany({
				where, orderBy: [{ checkInDate: "desc" }, { updatedAt: "desc" }],
			});
			countStudentDays(records, (id, date, key) => {
				if (key === status) entries.push({ id, date });
			});
		}
		const students = await prisma.student.findMany({
			where: { id: { in: [...new Set(entries.map(entry => entry.id))] } },
			select: { id: true, studentId: true, user: { select: { account: { select: { avatar: true, title: true, firstName: true, lastName: true } } } } },
		});
		const names = new Map(students.map(student => [student.id, student]));
		return entries.map(({ id, date }) => {
			const student = names.get(id);
			const account = student?.user?.account;
			return { date, studentId: student?.id, avatar: account?.avatar, firstName: account?.firstName, lastName: account?.lastName, code: student?.studentId ?? "", name: [account?.title, account?.firstName, account?.lastName].filter(Boolean).join(" ") };
		});
	}

	static async getByTeacherAndClassroom(_teacherId: string, classroomId: string, date?: string) {
		// ถ้ามี date ให้กรองเฉพาะวันนั้น ไม่เช่นนั้นจะส่งข้อมูลวันเก่ากลับมาผิดๆ
		const where = date
			? (() => {
					const { start, end } = getBangkokDayRange(date);
					return {
						classroomId,
						checkInDate: { gte: start, lte: end },
					};
				})()
			: { classroomId };

		const record = await prisma.reportCheckIn.findFirst({
			where,
			orderBy: [{ checkInDate: "desc" }, { updatedAt: "desc" }],
		});
		return record ?? {};
	}

	static async getByDate(teacherId: string, classroomId: string, date: string) {
		const { start: startDate, end: endDate } = getBangkokDayRange(date);

		const classroom = await prisma.classroom.findUnique({
			where: { id: classroomId },
		});
		if (!classroom) return [];

		const reportCheckIn = await prisma.reportCheckIn.findFirst({
			where: {
				classroomId,
				checkInDate: { gte: startDate, lte: endDate },
			},
			orderBy: { updatedAt: "desc" },
		});

		const teacherUser = await prisma.user.findFirstOrThrow({
			where: { teacher: { id: reportCheckIn?.teacherId ?? teacherId } },
			select: {
				id: true,
				username: true,
				account: {
					select: {
						id: true,
						title: true,
						firstName: true,
						lastName: true,
						avatar: true,
					},
				},
				teacher: {
					select: {
						id: true,
						teacherId: true,
						jobTitle: true,
						academicStanding: true,
						status: true,
					},
				},
			},
		});

		const studentsInfo = await prisma.user.findMany({
			where: { student: { classroomId } },
			select: {
				id: true,
				username: true,
				student: { select: { id: true, studentId: true, status: true } },
				account: {
					select: {
						id: true,
						title: true,
						firstName: true,
						lastName: true,
						avatar: true,
					},
				},
			},
			orderBy: [{ student: { studentId: "asc" } }],
		});

		const students = studentsInfo.map((student) => ({
			...student,
			checkInStatus: reportCheckIn ? (reportCheckIn.present.includes(student.student?.id ?? "") ? "present" : reportCheckIn.absent.includes(student.student?.id ?? "") ? "absent" : reportCheckIn.late.includes(student.student?.id ?? "") ? "late" : reportCheckIn.leave.includes(student.student?.id ?? "") ? "leave" : reportCheckIn.internship.includes(student.student?.id ?? "") ? "internship" : "none") : "notCheckIn",
			teacher: teacherUser,
		}));

		return [{ ...classroom, reportCheckIn: reportCheckIn ?? null, students }];
	}

	static async getByDateRange(startDate: string, endDate: string) {
		const { start } = getBangkokDayRange(startDate);
		const { end } = getBangkokDayRange(endDate);

		const classrooms = await prisma.classroom.findMany({
			select: {
				_count: { select: { student: true } },
				id: true,
				name: true,
				level: {
					select: {
						id: true,
						levelName: true,
						levelFullName: true,
					},
				},
				department: {
					select: {
						id: true,
						departmentId: true,
						name: true,
					},
				},
			},
		});

		const nameNumberRegex = /^([^\d]+)(\d+\/\d+)-(.*)$/;
		const sortedClassrooms = classrooms
			.sort((a, b) => {
				const nameA = a.name ?? "";
				const nameB = b.name ?? "";
				const matchA = nameA.match(nameNumberRegex);
				const matchB = nameB.match(nameNumberRegex);
				if (!matchA || !matchB) return nameA.localeCompare(nameB);
				const prefixA = matchA[1] ?? "";
				const numberA = matchA[2] ?? "";
				const suffixA = matchA[3] ?? "";
				const prefixB = matchB[1] ?? "";
				const numberB = matchB[2] ?? "";
				const suffixB = matchB[3] ?? "";
				if (prefixA !== prefixB) return prefixA.localeCompare(prefixB);
				const [majorA = "0", minorA = "0"] = numberA.split("/");
				const [majorB = "0", minorB = "0"] = numberB.split("/");
				if (majorA !== majorB) return Number(majorA) - Number(majorB);
				if (minorA !== minorB) return Number(minorA) - Number(minorB);
				return suffixA.localeCompare(suffixB);
			})
			.sort((a, b) => (a.department?.name ?? "").localeCompare(b.department?.name ?? ""));

		const totalStudents = await prisma.student.count();

		const checkIn = await Promise.all(
			sortedClassrooms.map(async (classroom) => {
				const records = await prisma.reportCheckIn.findMany({
					where: {
						classroomId: classroom.id,
						checkInDate: { gte: start, lte: end },
					},
					orderBy: [{ checkInDate: "desc" }, { updatedAt: "desc" }],
				});

				const latest = records[0] ?? null;

				const checkInBy = latest?.createdBy
					? await prisma.user.findFirst({
							where: { teacher: { id: latest.createdBy } },
							select: {
								id: true,
								username: true,
								account: {
									select: {
										id: true,
										title: true,
										firstName: true,
										lastName: true,
										avatar: true,
									},
								},
							},
						})
					: null;

				const counts = countStudentDays(records);
				const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
				const pct = (n: number) => (total > 0 ? Math.round((n / total) * 10000) / 100 : 0);

				return {
					...classroom,
					studentCount: classroom._count.student,
					present: counts.present,
					presentPercent: pct(counts.present),
					absent: counts.absent,
					absentPercent: pct(counts.absent),
					late: counts.late,
					latePercent: pct(counts.late),
					leave: counts.leave,
					leavePercent: pct(counts.leave),
					internship: counts.internship,
					internshipPercent: pct(counts.internship),
					total,
					checkInDate: latest?.checkInDate ?? null,
					...(checkInBy ? { checkInBy } : {}),
				};
			}),
		);

		if (startDate !== endDate) return { students: totalStudents, checkIn };
		const weekStart = new Date(start);
		weekStart.setUTCDate(weekStart.getUTCDate() - 7);
		const previous = await prisma.reportCheckIn.findFirst({
			where: { checkInDate: { gte: weekStart, lt: start }, classroomId: { in: classrooms.map(room => room.id) } },
			orderBy: { checkInDate: "desc" },
			select: { checkInDate: true },
		});
		if (!previous?.checkInDate) return { students: totalStudents, checkIn };
		const date = getBangkokDatePart(previous.checkInDate);
		const range = getBangkokDayRange(date);
		const records = await prisma.reportCheckIn.findMany({
			where: {
				checkInDate: { gte: range.start, lte: range.end },
				classroomId: { in: classrooms.map(room => room.id) },
			},
			select: { classroomId: true, checkInDate: true, present: true, absent: true, late: true, leave: true, internship: true },
			orderBy: [{ checkInDate: "desc" }, { updatedAt: "desc" }],
		});
		const counts = countStudentDays([]);
		for (const group of Object.values(Object.groupBy(records, record => record.classroomId))) {
			const subtotal = countStudentDays(group ?? []);
			for (const key of ATTENDANCE_STATUSES) counts[key] += subtotal[key];
		}
		return { students: totalStudents, checkIn, previous: { date, ...counts } };
	}

	static async getSummary(_teacherId: string, classroomId: string) {
		const studentsInfo = await prisma.user.findMany({
			where: { student: { classroomId } },
			select: {
				id: true,
				username: true,
				student: { select: { id: true, studentId: true } },
				account: {
					select: {
						id: true,
						title: true,
						firstName: true,
						lastName: true,
						avatar: true,
					},
				},
			},
			orderBy: [{ account: { firstName: "asc" } }, { account: { lastName: "asc" } }],
		});

		const checkIns = await prisma.reportCheckIn.findMany({
			where: { classroomId },
			orderBy: { checkInDate: "asc" },
		});

		const total = checkIns.length;

		return studentsInfo.map((student) => {
			const studentRecordId = student.student?.id ?? "";
			const present = checkIns.filter((r) => r.present?.includes(studentRecordId)).length;
			const absent = checkIns.filter((r) => r.absent?.includes(studentRecordId)).length;
			const late = checkIns.filter((r) => r.late?.includes(studentRecordId)).length;
			const leave = checkIns.filter((r) => r.leave?.includes(studentRecordId)).length;
			const internship = checkIns.filter((r) => r.internship?.includes(studentRecordId)).length;

			return {
				...student,
				present,
				presentPercent: total > 0 ? (present / total) * 100 : 0,
				absent,
				absentPercent: total > 0 ? (absent / total) * 100 : 0,
				late,
				latePercent: total > 0 ? (late / total) * 100 : 0,
				leave,
				leavePercent: total > 0 ? (leave / total) * 100 : 0,
				internship,
				internshipPercent: total > 0 ? (internship / total) * 100 : 0,
				checkInTotal: total,
			};
		});
	}

	static async update(id: string, data: ReportCheckInModel["updateBody"], actor: string) {
		return prisma.$transaction(async tx => {
			const current = await tx.reportCheckIn.findUnique({ where: { id } });
			if (!current) throw new BadRequestError("Unknown report");
			const ids = ATTENDANCE_STATUSES.flatMap(status => data[status] ?? current[status] ?? []);
			const count = await tx.student.count({ where: { classroomId: current.classroomId, id: { in: ids } } });
			if (count !== ids.length) throw new BadRequestError("Invalid roster");
			const { present, absent, late, leave, internship, status } = data;
			return tx.reportCheckIn.update({
				where: { id, version: current.version },
				data: { present, absent, late, leave, internship, status, updatedBy: actor, version: { increment: 1 } },
			});
		});
	}

	static async getStudentWeekly(studentId: string, classroomId: string, start: string, end: string) {
		const { start: startDate } = getBangkokDayRange(start);
		const { end: endDate } = getBangkokDayRange(end);
		const records = await prisma.reportCheckIn.findMany({
			where: {
				classroomId,
				checkInDate: { gte: startDate, lte: endDate },
			},
			orderBy: { checkInDate: "asc" },
		});
		return records.map((r) => ({
			...r,
			studentStatus: r.present?.includes(studentId) ? "present" : r.absent?.includes(studentId) ? "absent" : r.late?.includes(studentId) ? "late" : r.leave?.includes(studentId) ? "leave" : r.internship?.includes(studentId) ? "internship" : "unknown",
		}));
	}

	static async delete(id: string) {
		await prisma.reportCheckIn.delete({ where: { id } });
	}
}
