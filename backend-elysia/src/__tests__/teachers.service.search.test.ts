import { beforeEach, describe, expect, it, mock } from "bun:test";

const mockTeacherFindMany = mock();
const mockTeacherCount = mock();
const mockAuditLogFindMany = mock();
const mockAuditLogDeleteMany = mock();
const mockAuditLogCount = mock();
const mockAuditLogFindFirst = mock();
const mockAuditLogCreate = mock();

mock.module("@/libs/prisma", () => ({
  prisma: {
    teacher: {
      findMany: mockTeacherFindMany,
      count: mockTeacherCount,
    },
    auditLog: {
      findMany: mockAuditLogFindMany,
      deleteMany: mockAuditLogDeleteMany,
      count: mockAuditLogCount,
      findFirst: mockAuditLogFindFirst,
      create: mockAuditLogCreate,
    },
  },
}));

mock.module("@/infrastructure/logging", () => ({
  createLogger: () => ({
    info: () => undefined,
    debug: () => undefined,
    warn: () => undefined,
    error: () => undefined,
  }),
}));

const { TeacherService } = await import("@/modules/teachers/service");

// Older rows hold "Active", "true" or nothing, and all of them are open
const NOT_CLOSED = {
  OR: [{ status: null }, { NOT: { status: { in: ["inactive", "false"], mode: "insensitive" } } }],
};

describe("TeacherService.search", () => {
  beforeEach(() => {
    mockTeacherFindMany.mockReset();
    mockTeacherCount.mockReset();
    mockAuditLogFindMany.mockReset();
    mockAuditLogDeleteMany.mockReset();
    mockAuditLogCreate.mockReset();
  });

  it("aggregates login audit logs by teacher username and day", async () => {
    mockTeacherFindMany.mockResolvedValueOnce([
      {
        id: "teacher-1",
        teacherId: "T001",
        status: "active",
        user: {
          username: "alice",
          email: "alice@example.com",
          password: "secret",
          accessToken: null,
          refreshToken: null,
          expiresAt: null,
          account: {
            id: "account-1",
            firstName: "Alice",
            lastName: "Teacher",
          },
        },
        classrooms: [],
      },
      {
        id: "teacher-2",
        teacherId: "T002",
        status: "active",
        user: {
          username: "bob",
          email: "bob@example.com",
          password: "secret",
          accessToken: null,
          refreshToken: null,
          expiresAt: null,
          account: {
            id: "account-2",
            firstName: "Bob",
            lastName: "Teacher",
          },
        },
        classrooms: [],
      },
    ]);
    mockTeacherCount.mockResolvedValueOnce(2);
    mockAuditLogFindMany.mockResolvedValueOnce([
      {
        createdAt: new Date("2026-05-01T01:00:00.000Z"),
        createdBy: "alice",
      },
      {
        createdAt: new Date("2026-05-01T15:30:00.000Z"),
        createdBy: "alice",
      },
      {
        createdAt: new Date("2026-05-02T03:45:00.000Z"),
        createdBy: "alice",
      },
      {
        createdAt: new Date("2026-05-03T05:15:00.000Z"),
        createdBy: "bob",
      },
      {
        createdAt: new Date("2026-05-03T06:15:00.000Z"),
        createdBy: null,
      },
    ]);

    const result = await TeacherService.search({ q: "", take: 20 });

    expect(mockTeacherFindMany).toHaveBeenCalledWith({
      where: undefined,
      skip: 0,
      take: 20,
      orderBy: {
        user: {
          username: "asc",
        },
      },
      include: expect.anything(),
    });

    expect(mockAuditLogFindMany).toHaveBeenCalledWith({
      where: {
        createdBy: {
          in: ["alice", "bob"],
        },
        action: {
          equals: "Login",
          mode: "insensitive",
        },
      },
      select: {
        createdAt: true,
        createdBy: true,
      },
    });

    expect(result.total).toBe(2);
    expect(result.data[0]).toEqual(
      expect.objectContaining({
        id: "teacher-1",
        loginCountByUser: [
          { date: "2026-05-01", count: 2 },
          { date: "2026-05-02", count: 1 },
        ],
      }),
    );
    expect(result.data[1]).toEqual(
      expect.objectContaining({
        id: "teacher-2",
        loginCountByUser: [{ date: "2026-05-03", count: 1 }],
      }),
    );
    expect(result.data[0].user.password).toBeUndefined();
  });
});

describe("TeacherService.stats", () => {
  beforeEach(() => {
    mockTeacherFindMany.mockReset();
    mockTeacherCount.mockReset();
    mockAuditLogFindMany.mockReset();
  });

  it("counts all, active and classroom-advising teachers when no search term is sent", async () => {
    mockTeacherCount
      .mockResolvedValueOnce(134)
      .mockResolvedValueOnce(7)
      .mockResolvedValueOnce(80);

    const result = await TeacherService.stats({});

    expect(mockTeacherCount.mock.calls.map(([args]) => args)).toEqual([
      { where: undefined },
      { where: { AND: [{}, NOT_CLOSED] } },
      { where: { classrooms: { some: {} } } },
    ]);
    expect(result).toEqual({ total: 134, active: 7, withClassrooms: 80 });
  });

  it("narrows every count by the same condition the search uses", async () => {
    mockTeacherCount.mockResolvedValue(0);
    mockTeacherFindMany.mockResolvedValueOnce([]);
    mockAuditLogFindMany.mockResolvedValueOnce([]);

    await TeacherService.stats({ q: "som" });
    await TeacherService.search({ q: "som" });

    const searchWhere = mockTeacherFindMany.mock.calls[0][0].where;
    const statsWheres = mockTeacherCount.mock.calls
      .slice(0, 3)
      .map(([args]) => args.where);

    expect(statsWheres[0]).toEqual(searchWhere);
    expect(statsWheres[1]).toEqual({ AND: [searchWhere, NOT_CLOSED] });
    expect(statsWheres[2]).toEqual({
      ...searchWhere,
      classrooms: { some: {} },
    });
  });
});

describe("TeacherService.resetAllLoginDays", () => {
  beforeEach(() => {
    mockTeacherFindMany.mockReset();
    mockAuditLogDeleteMany.mockReset();
    mockAuditLogCreate.mockReset();
  });

  it("restarts the count from the last reset without deleting login history", async () => {
    mockTeacherFindMany.mockResolvedValueOnce([
      {
        id: "teacher-1",
        user: {
          username: "alice",
        },
      },
      {
        id: "teacher-2",
        user: {
          username: "bob",
        },
      },
      {
        id: "teacher-3",
        user: {
          username: null,
        },
      },
    ]);
    mockAuditLogCount.mockResolvedValueOnce(4);
    mockAuditLogFindFirst.mockResolvedValueOnce({ createdAt: new Date("2026-12-01T00:00:00Z") });
    mockAuditLogCreate.mockResolvedValueOnce({ id: "audit-1" });

    const result = await TeacherService.resetAllLoginDays({
      username: "admin",
    });

    expect(mockTeacherFindMany).toHaveBeenCalledWith({
      select: {
        id: true,
        user: {
          select: {
            username: true,
          },
        },
      },
    });
    expect(mockAuditLogDeleteMany).not.toHaveBeenCalled();
    expect(mockAuditLogCount).toHaveBeenCalledWith({
      where: {
        createdBy: {
          in: ["alice", "bob"],
        },
        action: {
          equals: "Login",
          mode: "insensitive",
        },
        createdAt: { gt: new Date("2026-12-01T00:00:00Z") },
      },
    });
    expect(mockAuditLogCreate).toHaveBeenCalledWith({
      data: {
        action: "RESET_ALL_TEACHER_LOGIN_DAYS",
        model: "Teacher",
        detail: "Reset login day history for 2 teachers",
        oldValue: "4",
        newValue: "0",
        createdBy: "admin",
      },
    });
    expect(result).toEqual({
      deleted: 4,
      teacherCount: 2,
    });
  });

  it("returns zero when there are no teacher usernames to reset", async () => {
    mockTeacherFindMany.mockResolvedValueOnce([]);
    mockAuditLogCreate.mockResolvedValueOnce({ id: "audit-2" });

    const result = await TeacherService.resetAllLoginDays({ username: "admin" });

    expect(mockAuditLogDeleteMany).not.toHaveBeenCalled();
    expect(result).toEqual({
      deleted: 0,
      teacherCount: 0,
    });
  });
});