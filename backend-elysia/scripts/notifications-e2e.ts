import { setSystemTime } from "bun:test";
import assert from "node:assert/strict";
import { Elysia } from "elysia";
import { jwt } from "@elysiajs/jwt";

const target = new URL(process.env.DATABASE_URL || "");
if (target.hostname !== "127.0.0.1" || process.env.NOTIFICATION_E2E_PORT !== target.port || !target.port) {
  throw new Error("Use a disposable local PostgreSQL instance and set NOTIFICATION_E2E_PORT");
}
process.env.JWT_SECRET = crypto.randomUUID() + crypto.randomUUID();
delete process.env.VAPID_PRIVATE_KEY;
const { unscopedPrisma: db } = await import("../src/libs/prisma");
assert.equal(await db.user.count(), 0);
setSystemTime(new Date("2026-12-22T01:00:00Z"));
const { api } = await import("../src/api");
const { errorHandler } = await import("../src/plugins/error-handler");
const { withAcademicYearRequest } = await import("../src/modules/academic-years/request-scope");
const auth = jwt({ name: "jwt", secret: process.env.JWT_SECRET });
const { responsePlugin } = await import("../src/plugins/response");
const app = new Elysia().use(errorHandler).use(responsePlugin).use(auth).use(api);
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch: (request) => withAcademicYearRequest(request, () => app.fetch(request)),
});
try {
  await db.academicYear.create({ data: { academicYear: 2569, activeState: { create: {} } } });
  const tokens = new Map<string, string>();
  for (const role of ["Admin", "Teacher"] as const) {
    const user = await db.user.create({ data: { username: role, password: crypto.randomUUID(), role } });
    tokens.set(role, await auth.decorator.jwt.sign({ sub: user.id, username: role, roles: role }));
    if (role === "Teacher")
      await db.teacher.create({
        data: {
          id: "advisor",
          userId: user.id,
          classrooms: { create: { classroom: { create: { id: "room", name: "E2E", student: { create: {} } } } } },
        },
      });
  }
  const request = async (role: string, path: string, method = "GET", data?: object, status = 200) => {
    const response = await fetch(new URL("/api/" + path, server.url), {
      method,
      headers: { Authorization: "Bearer " + tokens.get(role), "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const body = await response.text();
    assert.equal(response.status, status, path + " " + body.slice(0, 300));
    const result = JSON.parse(body);
    return result.success === true ? result.data : result;
  };
  const count = async (role = "Teacher") => (await request(role, "notifications")).unread;
  assert.equal(await count(), 0);
  const report = await request(
    "Teacher",
    "reportCheckIn",
    "POST",
    { teacherId: "advisor", classroomId: "room", checkInDate: "2026-12-30" },
    201,
  );
  const waitCount = async (expected: number) => {
    for (let i = 0; i < 30; i++) {
      if ((await count()) === expected) return;
      await Bun.sleep(50);
    }
    assert.equal(await count(), expected);
  };
  await waitCount(1);
  const member = await db.student.findFirstOrThrow({ where: { classroomId: "room" } });
  await request("Teacher", "reportCheckIn/" + report.id + "/daily-report", "PATCH", { present: [member.id] });
  assert.equal(await count(), 1);
  assert.equal(await count("Admin"), 0);
  await request("Teacher", "notifications/read", "POST", {});
  assert.equal(await count(), 0);
  await db.reportCheckIn.delete({ where: { id: report.id } });
  await request(
    "Teacher",
    "reportCheckIn",
    "POST",
    { teacherId: "advisor", classroomId: "room", checkInDate: "2026-12-30" },
    201,
  );
  await request(
    "Teacher",
    "reportCheckIn",
    "POST",
    { teacherId: "advisor", classroomId: "room", checkInDate: "2026-12-31" },
    201,
  );
  await waitCount(1);
  const inbox = await request("Teacher", "notifications");
  assert.equal(inbox.items.length, 2);
  assert.equal(
    inbox.items.find((item: { readAt: string | null }) => !item.readAt)?.event,
    "attendance:saved:room:2026-12-31",
  );
  console.log("PASS notification HTTP E2E");
  const { getBangkokDatePart } = await import("../src/libs/date");
  const day = getBangkokDatePart(new Date());
  for (const id of ["cover", "head", "backup"]) {
    const user = await db.user.create({
      data: { username: id, password: crypto.randomUUID(), role: "Teacher", teacher: { create: { id } } },
    });
    tokens.set(id, await auth.decorator.jwt.sign({ sub: user.id, username: id, roles: "Teacher" }));
  }
  await db.department.create({
    data: {
      headTeacherId: "head",
      classroom: {
        create: {
          id: "target",
          name: "Target",
          student: { create: { id: "student" } },
          teachers: { create: { teacherId: "advisor" } },
        },
      },
    },
  });
  const body = { classroomId: "target", teacherId: "cover", dates: [day], reason: "Meeting" };
  const save = { classroomId: "target", teacherId: "cover", checkInDate: day, present: ["student"] };
  const roster = "attendance/roster?day=" + day + "&classroomId=target";
  const tasks = "attendance/tasks?day=" + day;
  const preview = await request("Teacher", "attendance/preview?classroomId=target&start=" + day + "&end=" + day);
  assert.equal(preview[0].status, "available");
  await request("backup", "attendance/assign", "POST", body, 403);
  await request("head", "attendance/assign", "POST", { ...body, classroomId: "room" }, 403);
  const week = await request("Teacher", "attendance/preview?classroomId=target&start=" + day + "&end=2026-12-27");
  assert.deepEqual(
    week.map((item: { status: string }) => item.status),
    ["available", "available", "available", "available", "holiday", "holiday"],
  );
  await request("Teacher", "attendance/assign", "POST", { ...body, dates: ["2026-12-23", "2026-12-24"] });
  await request("cover", "attendance/roster?day=2026-12-23&classroomId=target", "GET", undefined, 403);
  const next = (await request("head", "attendance/tasks?day=2026-12-23")).rooms[0].assignment;
  await request("head", "attendance/assign", "POST", {
    ...body,
    teacherId: "backup",
    dates: ["2026-12-23"],
    replaceId: next.id,
  });
  assert.equal((await request("backup", "attendance/tasks?day=2026-12-23")).rooms[0].mine, true);
  await request("head", "attendance/assign", "POST", body);
  await request("Teacher", "attendance/assign", "POST", body, 409);
  const assigned = async () => (await request("cover", tasks)).rooms[0].assignment.id;
  assert.equal((await request("cover", roster)).length, 1);
  await request("cover", "attendance/close", "POST", {
    id: await assigned(),
    action: "returned",
    reason: "Unavailable",
  });
  await request("cover", roster, "GET", undefined, 403);
  await request("cover", "reportCheckIn/teacher/cover/classroom/target?date=" + day, "GET", undefined, 403);
  await request("Teacher", "attendance/assign", "POST", body);
  await request("head", "attendance/close", "POST", { id: await assigned(), action: "revoked", reason: "Changed" });
  await request("cover", "reportCheckIn", "POST", save, 403);
  await request("Teacher", "attendance/assign", "POST", body);
  await request("cover", "reportCheckIn", "POST", { ...save, absent: ["student"] }, 400);
  const saved = await request("cover", "reportCheckIn", "POST", save, 201);
  assert.equal(saved.recordedAs, "delegate");
  await request("cover", "reportCheckIn/" + saved.id + "/daily-report", "PATCH", { present: [] }, 403);
  await request("cover", "reportCheckIn/" + saved.id, "DELETE", undefined, 403);
  await request("Teacher", "reportCheckIn", "POST", { ...save, teacherId: "advisor" }, 409);
  await waitCount(2);
  assert.equal((await request("Teacher", "reportCheckIn/teacher/advisor/classroom/target?date=" + day)).id, saved.id);
  await request("Admin", "attendance/grant", "POST", { teacherId: "backup", enabled: true });
  await db.classroom.create({ data: { id: "urgent", name: "Urgent", student: { create: { id: "u" } } } });
  const urgent = { classroomId: "urgent", teacherId: "backup", checkInDate: day, late: ["u"] };
  await request("backup", "reportCheckIn", "POST", urgent, 403);
  const responses = await Promise.all(
    [1, 2].map(() =>
      fetch(new URL("/api/reportCheckIn", server.url), {
        method: "POST",
        headers: { Authorization: "Bearer " + tokens.get("backup"), "Content-Type": "application/json" },
        body: JSON.stringify({ ...urgent, emergencyReason: "Emergency" }),
      }),
    ),
  );
  assert.deepEqual(responses.map((r) => r.status).sort(), [201, 409]);
  assert.equal(await db.attendanceAudit.count({ where: { action: "emergency", reason: "Emergency" } }), 1);
  await request("Admin", "attendance/grant", "POST", { teacherId: "backup", enabled: false });
  await request("backup", "attendance/roster?day=" + day + "&classroomId=target", "GET", undefined, 403);
  await db.classroom.create({
    data: { id: "leader-room", name: "Class A", teachers: { create: { teacherId: "advisor" } } },
  });
  for (const id of ["leader", "peer", "outsider"]) {
    const user = await db.user.create({
      data: {
        role: "Student",
        username: id,
        password: crypto.randomUUID(),
        student: { create: { id, classroomId: id === "outsider" ? "room" : "leader-room" } },
      },
    });
    tokens.set(id, await auth.decorator.jwt.sign({ sub: user.id, username: id, roles: "Student" }));
  }
  const leaderPath = "attendance/leader";
  const roomPath = leaderPath + "/room?classroomId=leader-room&day=" + day;
  const assign = { classroomId: "leader-room", studentId: "leader", day };
  await request("backup", roomPath, "GET", undefined, 403);
  await request("Teacher", leaderPath + "/assign", "POST", { ...assign, studentId: "outsider" }, 403);
  const task = await request("Teacher", leaderPath + "/assign", "POST", assign);
  await request("Teacher", leaderPath + "/assign", "POST", assign, 409);
  assert.equal((await request("peer", leaderPath)).job, null);
  assert.equal((await request("leader", leaderPath)).job.students.length, 2);
  const submission = { id: task.id, marks: { leader: "present", peer: "late" } };
  await request("peer", leaderPath + "/submit", "POST", submission, 403);
  await request("leader", leaderPath + "/submit", "POST", { id: task.id, marks: { leader: "present" } }, 400);
  await request(
    "leader",
    leaderPath + "/submit",
    "POST",
    { id: task.id, marks: { leader: "present", outsider: "late" } },
    400,
  );
  await request("leader", leaderPath + "/submit", "POST", submission);
  await request("leader", leaderPath + "/submit", "POST", submission, 403);
  assert.equal((await request("leader", leaderPath)).job.students.length, 0);
  assert.equal(await db.reportCheckIn.count({ where: { classroomId: "leader-room" } }), 0);
  assert.equal(await count(), 2);
  await request("Teacher", leaderPath + "/close", "POST", { id: task.id, action: "returned", feedback: "Check peer" });
  assert.equal((await request("leader", leaderPath)).job.feedback, "Check peer");
  await request("leader", leaderPath + "/submit", "POST", submission);
  assert.equal((await request("Teacher", roomPath)).task.marks.peer, "late");
  const approval = {
    classroomId: "leader-room",
    teacherId: "advisor",
    leaderSubmissionId: task.id,
    checkInDate: day,
    present: ["leader", "peer"],
  };
  await request("leader", "reportCheckIn", "POST", approval, 403);
  await request("Teacher", "reportCheckIn", "POST", { ...approval, leaderSubmissionId: undefined }, 409);
  const result = await request("Teacher", "reportCheckIn", "POST", approval, 201);
  assert.deepEqual(result.present, ["leader", "peer"]);
  await request("Teacher", "reportCheckIn", "POST", approval, 403);
  assert.equal((await request("leader", leaderPath)).job.status, "approved");
  await waitCount(3);
  console.log("PASS leader assignment, scope, roster validation, return, approval, notification");
  setSystemTime(new Date("2026-12-24T17:00:00Z"));
  await request("cover", "attendance/roster?day=2026-12-24&classroomId=target", "GET", undefined, 403);
  console.log("PASS delegation, return, revocation, department boundaries, permissions, emergency, concurrency");
} finally {
  setSystemTime();
  server.stop(true);
  await db.$disconnect();
}
