import { beforeEach, describe, expect, it, mock } from "bun:test";

const findTeacher = mock();
const findLogs = mock();
const findFirstLog = mock();

mock.module("@/libs/prisma", () => ({
  prisma: { teacher: { findUnique: findTeacher }, auditLog: { findMany: findLogs, findFirst: findFirstLog } },
}));

const { TeacherService } = await import("@/modules/teachers/service");

const NOW = new Date("2026-12-29T10:00:00Z");

describe("TeacherService.getLoginHistory", () => {
  beforeEach(() => {
    findTeacher.mockReset();
    findLogs.mockReset();
    findFirstLog.mockReset();
    findFirstLog.mockResolvedValue({ createdAt: new Date("2024-12-31T17:00:00Z") });
  });

  it("groups the logins and actions of that teacher by Thai day", async () => {
    findTeacher.mockResolvedValueOnce({ user: { id: "u1", username: "alice" } });
    findLogs.mockResolvedValueOnce([
      { action: "LoginFailed", createdAt: new Date("2026-12-27T16:59:00Z") },
      { action: "Login", createdAt: new Date("2026-12-27T17:00:00Z") },
      { action: "login", createdAt: new Date("2026-12-28T02:00:00Z") },
      { action: "CREATE_CHECK_IN", createdAt: new Date("2026-12-28T03:00:00Z") },
      { action: null, createdAt: new Date("2026-12-28T04:00:00Z") },
      { action: "Logout", createdAt: new Date("2026-12-28T05:00:00Z") },
    ]);

    expect(await TeacherService.getLoginHistory("t1", undefined, NOW)).toEqual({
      from: "2025-12-30",
      to: "2026-12-29",
      years: [2026, 2025],
      days: [
        { date: "2026-12-27", logins: [], actionCount: 0, failedCount: 1 },
        { date: "2026-12-28", logins: ["2026-12-27T17:00:00.000Z", "2026-12-28T02:00:00.000Z"], actionCount: 2, failedCount: 0 },
      ],
    });
    const { where } = findLogs.mock.calls[0][0];
    expect(where.createdBy).toEqual({ in: ["alice", "u1"] });
    expect(where.createdAt.gte.toISOString()).toBe("2025-12-29T17:00:00.000Z");
  });

  it("reads one past year from its first to its last Thai day", async () => {
    findTeacher.mockResolvedValueOnce({ user: { id: "u1", username: "alice" } });
    findLogs.mockResolvedValueOnce([]);

    expect(await TeacherService.getLoginHistory("t1", 2025, NOW)).toMatchObject({ from: "2025-01-01", to: "2025-12-31" });
    const { createdAt } = findLogs.mock.calls[0][0].where;
    expect(createdAt.gte.toISOString()).toBe("2024-12-31T17:00:00.000Z");
    expect(createdAt.lt.toISOString()).toBe("2025-12-31T17:00:00.000Z");
  });

  it("ends the current year today and refuses a future one", async () => {
    findTeacher.mockResolvedValue({ user: { id: "u1", username: "alice" } });
    findLogs.mockResolvedValue([]);

    expect(await TeacherService.getLoginHistory("t1", 2026, NOW)).toMatchObject({ from: "2026-01-01", to: "2026-12-29" });
    expect(TeacherService.getLoginHistory("t1", 2027, NOW)).rejects.toThrow("Year is in the future");
  });

  it("does not read the log for a teacher without a user account", async () => {
    findTeacher.mockResolvedValueOnce({ user: null });

    expect((await TeacherService.getLoginHistory("t1", undefined, NOW)).days).toEqual([]);
    expect(findLogs).not.toHaveBeenCalled();
  });

  it("refuses an unknown teacher", async () => {
    findTeacher.mockResolvedValueOnce(null);

    expect(TeacherService.getLoginHistory("nope", undefined, NOW)).rejects.toThrow("Teacher not found");
  });
});
