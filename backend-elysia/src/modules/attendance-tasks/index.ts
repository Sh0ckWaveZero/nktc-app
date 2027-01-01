import { Elysia, t } from "elysia";
import { authGuard, requireUser } from "@/middleware/auth";
import { AttendanceTasks } from "./service";

const day = t.String({ format: "date" });
const id = t.String({ minLength: 1, maxLength: 128 });
const reason = t.String({ minLength: 1, maxLength: 300 });

export const attendanceTasks = new Elysia({ prefix: "/attendance" })
  .use(authGuard)
  .get("/leader", async ({ user }) => ({ job: await AttendanceTasks.leaderJob(requireUser(user)) }))
  .get(
    "/leader/room",
    ({ user, query }) => AttendanceTasks.leaderRoom(requireUser(user), query.classroomId, query.day),
    { query: t.Object({ classroomId: id, day }) },
  )
  .post("/leader/assign", ({ user, body }) => AttendanceTasks.assignLeader(requireUser(user), body), {
    body: t.Object({ classroomId: id, day, studentId: id }),
  })
  .post("/leader/submit", ({ user, body }) => AttendanceTasks.submitLeader(requireUser(user), body.id, body.marks), {
    body: t.Object({ id, marks: t.Record(t.String(), t.String()) }),
  })
  .post("/leader/close", ({ user, body }) => AttendanceTasks.closeLeader(requireUser(user), body), {
    body: t.Object({
      id,
      action: t.Union([t.Literal("returned"), t.Literal("cancelled")]),
      feedback: t.Optional(reason),
    }),
  })
  .get(
    "/preview",
    ({ user, query }) => AttendanceTasks.preview(requireUser(user), query.classroomId, query.start, query.end),
    { query: t.Object({ start: day, end: day, classroomId: id }) },
  )
  .get("/tasks", ({ user, query }) => AttendanceTasks.list(requireUser(user), query.day), { query: t.Object({ day }) })
  .get("/roster", ({ user, query }) => AttendanceTasks.roster(requireUser(user), query.classroomId, query.day), {
    query: t.Object({ day, classroomId: id }),
  })
  .post("/assign", ({ user, body }) => AttendanceTasks.assign(requireUser(user), body), {
    body: t.Object({
      classroomId: id,
      teacherId: id,
      dates: t.Array(day, { minItems: 1, maxItems: 31, uniqueItems: true }),
      reason,
      replaceId: t.Optional(id),
    }),
  })
  .post("/close", ({ user, body }) => AttendanceTasks.close(requireUser(user), body), {
    body: t.Object({ id, reason, action: t.Union([t.Literal("returned"), t.Literal("revoked")]) }),
  })
  .post("/grant", ({ user, body }) => AttendanceTasks.grant(requireUser(user), body.teacherId, body.enabled), {
    body: t.Object({ teacherId: id, enabled: t.Boolean() }),
  });
