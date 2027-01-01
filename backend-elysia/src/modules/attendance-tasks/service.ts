import { getAcademicYearContext } from "@/libs/academic-year-context";
import { getBangkokDatePart, getBangkokDayRange, toStoredCheckInDate } from "@/libs/date";
import { BadRequestError, ConflictError, ForbiddenError } from "@/libs/errors";
import { prisma } from "@/libs/prisma";
import type { JwtPayload } from "@/middleware/auth";
import type { ReportCheckInModel } from "../report-check-in/model";
import { PermissionService } from "../permissions/service";

type Tx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];
const today = (): string => getBangkokDatePart(new Date());
const year = (): number => {
  const context = getAcademicYearContext();
  if (!context || context.activeAcademicYear !== context.academicYear) throw new ForbiddenError();
  return context.academicYear;
};
const checkDate = (day: string): Date => {
  const value = toStoredCheckInDate(day);
  if (!Number.isFinite(value.getTime()) || getBangkokDatePart(value) !== day) throw new BadRequestError("Invalid date");
  return value;
};
const eligible = { user: { role: "Teacher" as const, status: "active", lockedAt: null } };
const identity = { id: true, user: { select: { account: { select: { firstName: true, lastName: true } } } } } as const;
const teacherFor = async (tx: Tx, userId: string) => {
  const teacher = await tx.teacher.findFirst({ where: { userId, ...eligible }, select: { id: true } });
  if (!teacher) throw new ForbiddenError();
  return teacher.id;
};
const managed = (teacherId: string) => ({
  OR: [{ teachers: { some: { teacherId } } }, { department: { headTeacherId: teacherId } }],
});
const lockRoom = async (tx: Tx, classroomId: string): Promise<void> => {
  await tx.$queryRaw`SELECT id FROM classroom WHERE id = ${classroomId} FOR UPDATE`;
};
const active = (classroomId: string, day: string) => ({ classroomId, day, status: "active" });
const reportWhere = (classroomId: string, day: string) => {
  const { start, end } = getBangkokDayRange(day);
  return { classroomId, checkInDate: { gte: start, lte: end } };
};
const isHoliday = async (tx: Tx, date: Date) =>
  [0, 6].includes(date.getUTCDay()) ||
  Boolean(
    await tx.academicCalendarEvent.findFirst({
      where: { category: "holiday", startDate: { lte: date }, endDate: { gte: date } },
      select: { id: true },
    }),
  );
const audit = (
  tx: Tx,
  actor: string,
  action: string,
  classroomId: string,
  day: string,
  reference: string,
  reason: string,
) =>
  tx.attendanceAudit.create({ data: { actor, action, classroomId, day, reference, reason, academicYearId: year() } });

const openLeader = { status: { in: ["assigned", "submitted", "returned"] } };
const studentAccount = { role: "Student" as const, status: "active", lockedAt: null };
const members = (tx: Tx, classroomId: string) =>
  tx.student.findMany({
    where: { classroomId },
    orderBy: { studentId: "asc" },
    select: {
      id: true,
      studentId: true,
      user: { select: { account: { select: { firstName: true, lastName: true, avatar: true } } } },
    },
  });
const advisorFor = async (tx: Tx, user: JwtPayload, classroomId: string) => {
  const teacherId = await teacherFor(tx, user.id);
  if (!(await tx.teacherOnClassroom.findFirst({ where: { teacherId, classroomId } }))) throw new ForbiddenError();
};
const learner = async (tx: Tx, user: JwtPayload) => {
  if (user.roles !== "Student") throw new ForbiddenError();
  const student = await tx.student.findFirst({
    where: { userId: user.id, user: studentAccount, isGraduation: false },
    select: { id: true, classroomId: true, classroom: { select: { name: true } } },
  });
  if (!student?.classroomId) return null;
  return { studentId: student.id, classroomId: student.classroomId, name: student.classroom?.name };
};

/** จัดการงานตามห้องและวันที่ไทย */
export class AttendanceTasks {
  static async leaderJob(user: JwtPayload) {
    year();
    const student = await learner(prisma, user);
    if (!student) return null;
    const { studentId, classroomId, name } = student;
    const day = today();
    const task = await prisma.leaderAttendance.findFirst({
      where: { studentId, classroomId, day, status: { not: "cancelled" } },
      orderBy: { createdAt: "desc" },
    });
    if (!task) return null;
    const editable = ["assigned", "returned"].includes(task.status);
    return {
      id: task.id,
      day,
      name,
      status: task.status,
      feedback: task.feedback,
      marks: editable ? task.marks : {},
      students: editable ? await members(prisma, classroomId) : [],
    };
  }

  static async leaderRoom(user: JwtPayload, classroomId: string, day: string) {
    year();
    await advisorFor(prisma, user, classroomId);
    const task = await prisma.leaderAttendance.findFirst({ where: { classroomId, day, ...openLeader } });
    if (task) return { task, students: await members(prisma, classroomId) };
    const students = await prisma.student.findMany({
      where: { classroomId, user: studentAccount, isGraduation: false },
      orderBy: { studentId: "asc" },
      select: {
        id: true,
        studentId: true,
        user: { select: { account: { select: { firstName: true, lastName: true, avatar: true } } } },
      },
    });
    return { students, task: null };
  }

  static async assignLeader(user: JwtPayload, body: { classroomId: string; day: string; studentId: string }) {
    const { classroomId, day, studentId } = body;
    return prisma.$transaction(async (tx) => {
      await lockRoom(tx, classroomId);
      await advisorFor(tx, user, classroomId);
      if (
        !(await tx.student.findFirst({
          where: { id: studentId, classroomId, user: studentAccount, isGraduation: false },
        }))
      )
        throw new ForbiddenError();
      if (
        day < today() ||
        (await isHoliday(tx, checkDate(day))) ||
        (await tx.reportCheckIn.findFirst({ where: reportWhere(classroomId, day) })) ||
        (await tx.attendanceDelegation.findFirst({ where: active(classroomId, day) })) ||
        (await tx.leaderAttendance.findFirst({ where: { classroomId, day, ...openLeader } }))
      )
        throw new ConflictError("Unavailable date");
      const task = await tx.leaderAttendance.create({ data: { ...body, academicYearId: year(), assignedBy: user.id } });
      await audit(tx, user.id, "leaderAssigned", classroomId, day, task.id, studentId);
      return { id: task.id };
    });
  }

  static async submitLeader(user: JwtPayload, id: string, marks: Record<string, string>) {
    return prisma.$transaction(async (tx) => {
      const student = await learner(tx, user);
      if (!student) throw new ForbiddenError();
      const { studentId, classroomId } = student;
      await lockRoom(tx, classroomId);
      const day = today();
      const task = await tx.leaderAttendance.findFirst({
        where: { id, studentId, classroomId, day, status: { in: ["assigned", "returned"] } },
      });
      if (!task || (await tx.reportCheckIn.findFirst({ where: reportWhere(classroomId, day) })))
        throw new ForbiddenError();
      const ids = await tx.student.findMany({ where: { classroomId }, select: { id: true } });
      const allowed = new Set(["present", "absent", "late", "leave", "internship"]);
      if (
        ids.length !== Object.keys(marks).length ||
        !ids.every((s) => Object.hasOwn(marks, s.id) && allowed.has(marks[s.id]))
      )
        throw new BadRequestError("Invalid roster");
      await tx.leaderAttendance.update({
        where: { id },
        data: { status: "submitted", marks, submittedAt: new Date(), feedback: null },
      });
      await audit(tx, user.id, "leaderSubmitted", classroomId, day, id, "");
      return true;
    });
  }

  static async closeLeader(
    user: JwtPayload,
    body: { id: string; action: "returned" | "cancelled"; feedback?: string },
  ) {
    return prisma.$transaction(async (tx) => {
      const task = await tx.leaderAttendance.findUnique({ where: { id: body.id } });
      if (!task) throw new ForbiddenError();
      const { classroomId, day, id } = task;
      await lockRoom(tx, classroomId);
      await advisorFor(tx, user, classroomId);
      const feedback = body.feedback?.trim();
      if (body.action === "returned" && (!feedback || day !== today()))
        throw new BadRequestError("Feedback required today");
      const result = await tx.leaderAttendance.updateMany({
        where: { id, status: body.action === "returned" ? "submitted" : openLeader.status },
        data: { status: body.action, feedback, reviewedBy: user.id },
      });
      if (!result.count) throw new ConflictError("Already closed");
      await audit(
        tx,
        user.id,
        body.action === "returned" ? "leaderReturned" : "leaderCancelled",
        classroomId,
        day,
        id,
        feedback || "",
      );
      return true;
    });
  }
  static async list(user: JwtPayload, day: string) {
    year();
    const date = checkDate(day);
    const admin = user.roles === "Admin";
    if (!admin && (user.roles !== "Teacher" || !(await PermissionService.getFor("Teacher"))["attendance.create"]))
      throw new ForbiddenError();
    const teacherId = admin ? "" : await teacherFor(prisma, user.id);
    const emergency = !admin && Boolean(await prisma.attendanceGrant.findUnique({ where: { teacherId } }));
    const own = admin
      ? []
      : await prisma.attendanceDelegation.findMany({ where: { day, teacherId }, select: { classroomId: true } });
    const rooms = await prisma.classroom.findMany({
      where:
        admin || emergency ? {} : { OR: [...managed(teacherId).OR, { id: { in: own.map((a) => a.classroomId) } }] },
      select: {
        id: true,
        name: true,
        teachers: { select: { teacherId: true } },
        department: { select: { headTeacherId: true } },
      },
      orderBy: { name: "asc" },
    });
    const managerIds = rooms
      .filter(
        (r) => admin || r.department?.headTeacherId === teacherId || r.teachers.some((t) => t.teacherId === teacherId),
      )
      .map((r) => r.id);
    const scope = { classroomId: { in: rooms.map((r) => r.id) } };
    const { start, end } = getBangkokDayRange(day);
    const [teachers, assignments, reports, holiday, grants, history] = await Promise.all([
      prisma.teacher.findMany({
        where: { ...eligible, ...(admin || managerIds.length ? {} : { id: teacherId }) },
        select: identity,
      }),
      prisma.attendanceDelegation.findMany({
        where: { ...scope, day, OR: [{ classroomId: { in: managerIds } }, { teacherId }] },
        orderBy: { createdAt: "desc" },
      }),
      prisma.reportCheckIn.findMany({
        where: { ...scope, checkInDate: { gte: start, lte: end } },
        orderBy: { updatedAt: "desc" },
        select: { classroomId: true, teacherId: true, recordedAs: true, createdAt: true },
      }),
      isHoliday(prisma, date),
      admin ? prisma.attendanceGrant.findMany() : [],
      prisma.attendanceAudit.findMany({
        where: {
          day,
          OR: [{ classroomId: { in: managerIds } }, { actor: user.id }, ...(admin ? [{ classroomId: "*" }] : [])],
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);
    const actors = await prisma.user.findMany({
      where: {
        id: { in: Array.from(new Set([...history.map((h) => h.actor), ...assignments.map((a) => a.assignedBy)])) },
      },
      select: { id: true, username: true, account: { select: { firstName: true, lastName: true } } },
    });
    const names = new Map(
      actors.map((u) => [u.id, [u.account?.firstName, u.account?.lastName].filter(Boolean).join(" ") || u.username]),
    );
    const leaders = await prisma.leaderAttendance.findMany({
      where: { day, classroomId: { in: managerIds }, ...openLeader },
      select: { classroomId: true, status: true },
    });
    const leaderByRoom = new Map(leaders.map((l) => [l.classroomId, l.status]));
    const recipients = new Map(assignments.map((a) => [a.id, a.teacherId]));
    const managedRooms = new Set(managerIds);
    const roomReports = Object.groupBy(reports, (r) => r.classroomId);
    const roomEntries = Object.groupBy(assignments, (a) => a.classroomId);
    return {
      today: today(),
      holiday,
      emergency,
      grants: grants.map((g) => g.teacherId),
      history: history.map((h) => ({
        ...h,
        actor: names.get(h.actor) || h.actor,
        recipient: recipients.get(h.reference) || (h.classroomId === "*" ? h.reference : null),
      })),
      teachers: teachers.map((t) => ({
        id: t.id,
        name: [t.user?.account?.firstName, t.user?.account?.lastName].filter(Boolean).join(" ") || t.id,
      })),
      rooms: rooms.map((room) => {
        const records = roomReports[room.id] ?? [];
        const entries = roomEntries[room.id] ?? [];
        const assignment = entries.find((a) => a.status === "active");
        return {
          id: room.id,
          name: room.name || room.id,
          manager: !admin && managedRooms.has(room.id),
          leader: leaderByRoom.get(room.id),
          advisors: room.teachers.map((t) => t.teacherId),
          report: records[0],
          conflict: records.length > 1,
          assignment: assignment && { ...assignment, author: names.get(assignment.assignedBy) },
          last: entries[0],
          mine: assignment?.teacherId === teacherId,
          advisor: room.teachers.some((t) => t.teacherId === teacherId),
        };
      }),
    };
  }

  static async preview(user: JwtPayload, classroomId: string, start: string, end: string) {
    year();
    const actor = await teacherFor(prisma, user.id);
    if (!(await prisma.classroom.findFirst({ where: { id: classroomId, ...managed(actor) } })))
      throw new ForbiddenError();
    const first = checkDate(start);
    const last = checkDate(end);
    const dayMs = 86400000;
    const length = 1 + (last.getTime() - first.getTime()) / dayMs;
    if (start < today() || length < 1 || length > 31) throw new BadRequestError("Invalid range");
    const [holidays, assignments, reports, leaders] = await Promise.all([
      prisma.academicCalendarEvent.findMany({
        where: { category: "holiday", startDate: { lte: last }, endDate: { gte: first } },
      }),
      prisma.attendanceDelegation.findMany({ where: { classroomId, status: "active", day: { gte: start, lte: end } } }),
      prisma.reportCheckIn.findMany({
        where: { classroomId, checkInDate: { gte: getBangkokDayRange(start).start, lte: getBangkokDayRange(end).end } },
        select: { checkInDate: true },
      }),
      prisma.leaderAttendance.findMany({
        where: { classroomId, ...openLeader, day: { gte: start, lte: end } },
        select: { day: true },
      }),
    ]);
    return Array.from({ length }, (_, index) => {
      const date = new Date(first.getTime() + index * dayMs);
      const day = getBangkokDatePart(date);
      const holiday =
        [0, 6].includes(date.getUTCDay()) || holidays.some((h) => h.startDate <= date && h.endDate >= date);
      const status = reports.some((r) => r.checkInDate && getBangkokDatePart(r.checkInDate) === day)
        ? "done"
        : holiday
          ? "holiday"
          : assignments.some((a) => a.day === day) || leaders.some((l) => l.day === day)
            ? "assigned"
            : "available";
      return { day, status };
    });
  }

  static async assign(
    user: JwtPayload,
    body: { classroomId: string; teacherId: string; dates: string[]; reason: string; replaceId?: string },
  ) {
    const { classroomId, teacherId, dates, replaceId } = body;
    const reason = body.reason.trim();
    if (!reason || (replaceId && dates.length !== 1)) throw new BadRequestError("Invalid assignment");
    const sorted = [...dates].sort();
    if (checkDate(sorted[sorted.length - 1]).getTime() - checkDate(sorted[0]).getTime() > 30 * 86400000)
      throw new BadRequestError("Invalid range");
    return prisma.$transaction(async (tx) => {
      await lockRoom(tx, classroomId);
      const actor = await teacherFor(tx, user.id);
      if (
        actor === teacherId ||
        !(await tx.classroom.findFirst({ where: { id: classroomId, ...managed(actor) } })) ||
        !(await tx.teacher.findFirst({ where: { id: teacherId, ...eligible, classrooms: { none: { classroomId } } } }))
      )
        throw new ForbiddenError();
      const batchId = crypto.randomUUID();
      for (const day of dates) {
        const date = checkDate(day);
        if (
          day < today() ||
          (await isHoliday(tx, date)) ||
          (await tx.reportCheckIn.findFirst({ where: reportWhere(classroomId, day) }))
        )
          throw new ConflictError("Unavailable date");
        if (await tx.leaderAttendance.findFirst({ where: { classroomId, day, ...openLeader } }))
          throw new ConflictError("Leader assigned");
        const previous = await tx.attendanceDelegation.findFirst({ where: active(classroomId, day) });
        if (previous?.id !== replaceId) throw new ConflictError("Assignment changed");
        if (previous)
          await tx.attendanceDelegation.update({
            where: { id: previous.id },
            data: { status: "revoked", closedAt: new Date(), closedBy: user.id, closedReason: reason },
          });
        const row = await tx.attendanceDelegation.create({
          data: { academicYearId: year(), batchId, classroomId, day, reason, teacherId, assignedBy: user.id },
        });
        await audit(tx, user.id, previous ? "replace" : "assign", classroomId, day, row.id, reason);
      }
      return { batchId };
    });
  }

  static async close(user: JwtPayload, body: { id: string; reason: string; action: "returned" | "revoked" }) {
    if (!body.reason.trim()) throw new BadRequestError("Reason required");
    return prisma.$transaction(async (tx) => {
      const row = await tx.attendanceDelegation.findUnique({ where: { id: body.id } });
      if (!row || row.day < today()) throw new ForbiddenError();
      await lockRoom(tx, row.classroomId);
      const actor = await teacherFor(tx, user.id);
      if (
        body.action === "returned"
          ? row.teacherId !== actor
          : !(await tx.classroom.findFirst({ where: { id: row.classroomId, ...managed(actor) } }))
      )
        throw new ForbiddenError();
      const result = await tx.attendanceDelegation.updateMany({
        where: { id: row.id, status: "active" },
        data: { status: body.action, closedBy: user.id, closedReason: body.reason.trim(), closedAt: new Date() },
      });
      if (!result.count) throw new ConflictError("Assignment closed");
      await audit(tx, user.id, body.action, row.classroomId, row.day, row.id, body.reason.trim());
      return true;
    });
  }

  static async grant(user: JwtPayload, teacherId: string, enabled: boolean) {
    if (user.roles !== "Admin") throw new ForbiddenError();
    return prisma.$transaction(async (tx) => {
      if (enabled) {
        if (!(await tx.teacher.findFirst({ where: { id: teacherId, ...eligible } }))) throw new ForbiddenError();
        await tx.attendanceGrant.upsert({
          where: { teacherId },
          create: { teacherId, grantedBy: user.id },
          update: { grantedBy: user.id },
        });
      } else await tx.attendanceGrant.deleteMany({ where: { teacherId } });
      await audit(tx, user.id, enabled ? "grant" : "remove", "*", today(), teacherId, "");
      return true;
    });
  }

  static async roster(user: JwtPayload, classroomId: string, day: string) {
    year();
    const teacherId = await teacherFor(prisma, user.id);
    if (
      day !== today() ||
      (!(await prisma.attendanceDelegation.findFirst({ where: { ...active(classroomId, day), teacherId } })) &&
        !(await prisma.attendanceGrant.findUnique({ where: { teacherId } })))
    )
      throw new ForbiddenError();
    if (await prisma.reportCheckIn.findFirst({ where: reportWhere(classroomId, day) }))
      throw new ConflictError("Already saved");
    return prisma.student.findMany({
      where: { classroomId },
      orderBy: { studentId: "asc" },
      select: {
        id: true,
        studentId: true,
        user: { select: { account: { select: { firstName: true, lastName: true, avatar: true } } } },
      },
    });
  }

  static async record(user: JwtPayload, data: ReportCheckInModel["checkInBody"]) {
    const { classroomId, checkInDate, emergencyReason } = data;
    const day = getBangkokDatePart(checkInDate);
    const attendanceDate = checkDate(day);
    return prisma.$transaction(async (tx) => {
      await lockRoom(tx, classroomId);
      const teacherId = await teacherFor(tx, user.id);
      if (teacherId !== data.teacherId) throw new ForbiddenError();
      const advisor = await tx.teacherOnClassroom.findFirst({ where: { teacherId, classroomId } });
      const draft = await tx.leaderAttendance.findFirst({ where: { classroomId, day, ...openLeader } });
      if (
        data.leaderSubmissionId &&
        (!advisor || draft?.id !== data.leaderSubmissionId || draft.status !== "submitted")
      )
        throw new ForbiddenError();
      if (draft && !data.leaderSubmissionId) throw new ConflictError("ตรวจหรือถอนงานหัวหน้าห้องก่อนบันทึก");
      const assignment = await tx.attendanceDelegation.findFirst({ where: active(classroomId, day) });
      const recordedAs = advisor ? "advisor" : assignment?.teacherId === teacherId ? "delegate" : "emergency";
      if (!advisor && day !== today()) throw new ForbiddenError();
      if (
        recordedAs === "emergency" &&
        (!emergencyReason?.trim() || !(await tx.attendanceGrant.findUnique({ where: { teacherId } })))
      )
        throw new ForbiddenError();
      if (await tx.reportCheckIn.findFirst({ where: reportWhere(classroomId, day) }))
        throw new ConflictError("Already saved");
      const students = await tx.student.findMany({ where: { classroomId }, select: { id: true } });
      const ids = [data.present, data.absent, data.leave, data.late, data.internship].flatMap((group) => group ?? []);
      const valid = new Set(students.map((s) => s.id));
      if (
        ids.length !== new Set(ids).size ||
        ids.some((id) => !valid.has(id)) ||
        ((!advisor || draft) && ids.length !== valid.size)
      )
        throw new BadRequestError("Invalid roster");
      const report = await tx.reportCheckIn.create({
        data: {
          teacherId,
          classroomId,
          teacherKey: teacherId,
          classroomKey: classroomId,
          attendanceDate,
          checkInDate: attendanceDate,
          checkInTime: new Date(),
          recordedAs,
          recordedByUserId: user.id,
          createdBy: user.id,
          delegationId: recordedAs === "delegate" ? assignment?.id : null,
          present: data.present,
          absent: data.absent,
          leave: data.leave,
          late: data.late,
          internship: data.internship,
        },
      });
      if (draft) {
        await tx.leaderAttendance.update({
          where: { id: draft.id },
          data: { status: "approved", reportId: report.id, reviewedBy: user.id },
        });
        await audit(tx, user.id, "leaderApproved", classroomId, day, draft.id, "");
      }
      if (assignment)
        await tx.attendanceDelegation.update({
          where: { id: assignment.id },
          data: { status: "fulfilled", closedAt: new Date(), closedBy: user.id },
        });
      await audit(
        tx,
        user.id,
        recordedAs,
        classroomId,
        day,
        report.id,
        recordedAs === "emergency" ? emergencyReason!.trim() : "",
      );
      return report;
    });
  }
}
