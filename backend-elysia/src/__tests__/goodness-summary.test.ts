import { beforeEach, describe, expect, it, mock } from "bun:test";

process.env.JWT_SECRET = "test-jwt-secret-minimum-32-chars!!";

// --- Prisma mocks ---
const mockGroupBy = mock();
const mockGoodnessFindMany = mock();
const mockStudentFindMany = mock();
const mockUserFindUnique = mock();
// Sibling models + $transaction mirror behavior-reset.service.test.ts on purpose:
// bun runs every test file in one process and mock.module() registrations leak
// into files loaded later, so the leaked mock has to keep the shape they link against.
const mockTransaction = mock(async (operations: unknown[]) => Promise.all(operations));

mock.module("@/libs/prisma", () => ({
  prisma: {
    goodnessIndividual: {
      groupBy: mockGroupBy,
      findMany: mockGoodnessFindMany,
      count: mock(),
      deleteMany: mock(),
    },
    student: { findMany: mockStudentFindMany },
    badnessIndividual: { count: mock(), deleteMany: mock() },
    auditLog: { create: mock() },
    user: { findUnique: mockUserFindUnique },
    $transaction: mockTransaction,
  },
}));

mock.module("@/infrastructure/logging", () => ({
  logger: { info: mock(), warn: mock(), error: mock(), debug: mock() },
  createLogger: () => ({ info: mock(), warn: mock(), error: mock(), debug: mock() }),
}));

const { Elysia } = await import("elysia");
const { jwt } = await import("@elysiajs/jwt");
const { errorHandler } = await import("@/plugins/error-handler");
const { goodnessIndividual } = await import("@/modules/goodness-individual");
const { GoodnessService } = await import("@/modules/goodness-individual/service");

const testApp = new Elysia().use(errorHandler).use(goodnessIndividual);

const ACCOUNT = { firstName: "สมหญิง", lastName: "ใจดี", title: "เด็กหญิง" };

/** groupBy result shaped like Prisma's: one entry per studentKey with its summed score */
function mockRanked(entries: Array<[studentKey: string, goodnessScore: number | null]>) {
  mockGroupBy.mockResolvedValue(
    entries.map(([studentKey, goodnessScore]) => ({ studentKey, _sum: { goodnessScore } })),
  );
}

async function signToken(payload: Record<string, string>): Promise<string> {
  const res = await new Elysia()
    .use(jwt({ name: "jwt", secret: process.env.JWT_SECRET! }))
    .get("/sign", ({ jwt }) => jwt.sign(payload))
    .handle(new Request("http://localhost/sign"));
  return res.text();
}

function postSummary(body: unknown, token?: string): Promise<Response> {
  return testApp.handle(
    new Request("http://localhost/goodness-individual/summary", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    }),
  );
}

describe("GoodnessService.summary", () => {
  beforeEach(() => {
    mockGroupBy.mockReset();
    mockGoodnessFindMany.mockReset();
    mockStudentFindMany.mockReset();
    mockUserFindUnique.mockReset();
  });

  it("ranks students by total score in the database and returns only the requested page", async () => {
    mockRanked([
      ["s1", 75],
      ["s2", 70],
      ["s3", 65],
    ]);
    mockStudentFindMany.mockResolvedValue([
      { id: "s2", studentId: "68001", user: { account: ACCOUNT }, classroom: { name: "ปวช.1/1" } },
      { id: "s3", studentId: "68002", user: { account: ACCOUNT }, classroom: { name: "ปวช.1/2" } },
    ]);
    mockGoodnessFindMany.mockResolvedValue([
      {
        id: "r4",
        studentKey: "s3",
        goodnessDetail: "ช่วยงานโรงเรียน",
        goodnessScore: 5,
        goodDate: new Date("2026-07-22"),
        image: null,
      },
      {
        id: "r3",
        studentKey: "s2",
        goodnessDetail: "เก็บขยะ",
        goodnessScore: 5,
        goodDate: new Date("2026-07-01"),
        image: "a.webp",
      },
      {
        id: "r2",
        studentKey: "s2",
        goodnessDetail: "ช่วยเพื่อน",
        goodnessScore: 5,
        goodDate: new Date("2026-06-24"),
        image: null,
      },
    ]);

    const result = await GoodnessService.summary({ skip: 1, take: 2 });

    // Grouped by the real student identity, ordered deterministically, no per-record joins
    expect(mockGroupBy).toHaveBeenCalledTimes(1);
    expect(mockGroupBy).toHaveBeenCalledWith({
      by: ["studentKey"],
      where: {},
      _sum: { goodnessScore: true },
    });
    expect(mockStudentFindMany).toHaveBeenCalledTimes(1);
    expect(mockStudentFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: { in: ["s2", "s3"] } } }),
    );
    expect(mockGoodnessFindMany).toHaveBeenCalledTimes(1);
    expect(mockGoodnessFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { studentKey: { in: ["s2", "s3"] } } }),
    );

    expect(result).toEqual({
      total: 3,
      rows: [
        {
          runningNumber: 2,
          studentKey: "s2",
          studentCode: "68001",
          title: "เด็กหญิง",
          firstName: "สมหญิง",
          lastName: "ใจดี",
          classroomName: "ปวช.1/1",
          goodnessScore: 70,
          records: [
            {
              id: "r3",
              goodnessDetail: "เก็บขยะ",
              goodnessScore: 5,
              goodDate: new Date("2026-07-01"),
              image: "a.webp",
            },
            {
              id: "r2",
              goodnessDetail: "ช่วยเพื่อน",
              goodnessScore: 5,
              goodDate: new Date("2026-06-24"),
              image: null,
            },
          ],
        },
        {
          runningNumber: 3,
          studentKey: "s3",
          studentCode: "68002",
          title: "เด็กหญิง",
          firstName: "สมหญิง",
          lastName: "ใจดี",
          classroomName: "ปวช.1/2",
          goodnessScore: 65,
          records: [
            {
              id: "r4",
              goodnessDetail: "ช่วยงานโรงเรียน",
              goodnessScore: 5,
              goodDate: new Date("2026-07-22"),
              image: null,
            },
          ],
        },
      ],
    });
  });

  it("counts a student whose records all have a null score as zero instead of ranking them first", async () => {
    // This is the order PostgreSQL returns for ORDER BY SUM(...) DESC: NULL comes before real scores
    mockRanked([
      ["s-null", null],
      ["s-top", 30],
      ["s-zero", 0],
    ]);
    mockStudentFindMany.mockResolvedValue([]);
    mockGoodnessFindMany.mockResolvedValue([]);

    const result = await GoodnessService.summary({ skip: 0, take: 10 });

    expect(result.rows.map((row) => [row.studentKey, row.goodnessScore])).toEqual([
      ["s-top", 30],
      ["s-null", 0],
      ["s-zero", 0],
    ]);
  });

  it("returns no rows without loading student data when the page is past the last student", async () => {
    mockRanked([["s1", 75]]);

    const result = await GoodnessService.summary({ skip: 10, take: 10 });

    expect(result).toEqual({ total: 1, rows: [] });
    expect(mockStudentFindMany).not.toHaveBeenCalled();
    expect(mockGoodnessFindMany).not.toHaveBeenCalled();
  });

  it("defaults to the first page of 10 students", async () => {
    mockRanked(Array.from({ length: 12 }, (_, index) => [`s${index + 1}`, 100 - index]));
    mockStudentFindMany.mockResolvedValue([]);
    mockGoodnessFindMany.mockResolvedValue([]);

    const result = await GoodnessService.summary({});

    expect(result.total).toBe(12);
    expect(result.rows.map((row) => row.runningNumber)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(mockStudentFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: { in: ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10"] } } }),
    );
  });

  it("applies classroom and date range filters to both the ranking and the page records", async () => {
    mockRanked([["s1", 20]]);
    mockStudentFindMany.mockResolvedValue([]);
    mockGoodnessFindMany.mockResolvedValue([]);

    await GoodnessService.summary({
      classroomId: "c1",
      startDate: "2026-06-01",
      endDate: "2026-08-31",
    });

    const where = {
      classroomId: "c1",
      goodDate: { gte: new Date("2026-06-01"), lte: new Date("2026-08-31") },
    };

    expect(mockGroupBy).toHaveBeenCalledWith(expect.objectContaining({ where }));
    expect(mockGoodnessFindMany).toHaveBeenCalledWith({
      where: { ...where, studentKey: { in: ["s1"] } },
      select: {
        id: true,
        studentKey: true,
        goodnessDetail: true,
        goodnessScore: true,
        goodDate: true,
        image: true,
      },
      orderBy: [{ goodDate: "desc" }, { id: "asc" }],
    });
  });

  it("falls back to blank student info and a zero score when the student row is gone", async () => {
    mockRanked([["ghost", null]]);
    mockStudentFindMany.mockResolvedValue([]);
    mockGoodnessFindMany.mockResolvedValue([
      { id: "r1", studentKey: "ghost", goodnessDetail: null, goodnessScore: null, goodDate: null, image: null },
    ]);

    const result = await GoodnessService.summary({ skip: 0, take: 10 });

    expect(result.rows).toEqual([
      {
        runningNumber: 1,
        studentKey: "ghost",
        studentCode: "",
        title: "",
        firstName: "",
        lastName: "",
        classroomName: "",
        goodnessScore: 0,
        records: [
          { id: "r1", goodnessDetail: null, goodnessScore: null, goodDate: null, image: null },
        ],
      },
    ]);
  });
});

describe("POST /goodness-individual/summary", () => {
  beforeEach(() => {
    mockGroupBy.mockReset();
    mockGoodnessFindMany.mockReset();
    mockStudentFindMany.mockReset();
    mockUserFindUnique.mockReset();
  });

  it("returns the ranked page with skip/take passed through", async () => {
    const token = await signToken({ sub: "teacher-1" });
    mockUserFindUnique.mockResolvedValue({ id: "teacher-1", username: "teacher", role: "Teacher", status: "active" });
    mockRanked([
      ["s1", 75],
      ["s2", 70],
    ]);
    mockStudentFindMany.mockResolvedValue([
      { id: "s2", studentId: "68001", user: { account: ACCOUNT }, classroom: { name: "ปวช.1/1" } },
    ]);
    mockGoodnessFindMany.mockResolvedValue([
      { id: "r2", studentKey: "s2", goodnessDetail: "เก็บขยะ", goodnessScore: 5, goodDate: new Date("2026-07-01"), image: null },
    ]);

    const res = await postSummary({ skip: 1, take: 1 }, token);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      total: 2,
      rows: [
        {
          runningNumber: 2,
          studentKey: "s2",
          studentCode: "68001",
          title: "เด็กหญิง",
          firstName: "สมหญิง",
          lastName: "ใจดี",
          classroomName: "ปวช.1/1",
          goodnessScore: 70,
          records: [
            {
              id: "r2",
              goodnessDetail: "เก็บขยะ",
              goodnessScore: 5,
              goodDate: "2026-07-01T00:00:00.000Z",
              image: null,
            },
          ],
        },
      ],
    });
  });

  it("rejects a page size outside 1-100 so the payload stays bounded", async () => {
    const token = await signToken({ sub: "teacher-1" });
    mockUserFindUnique.mockResolvedValue({ id: "teacher-1", username: "teacher", role: "Teacher", status: "active" });

    for (const body of [{ take: 0 }, { take: 101 }, { take: 100000 }]) {
      const res = await postSummary(body, token);

      expect(res.status).toBe(422);
    }

    expect(mockGroupBy).not.toHaveBeenCalled();
  });

  it("rejects a negative or fractional skip", async () => {
    const token = await signToken({ sub: "teacher-1" });
    mockUserFindUnique.mockResolvedValue({ id: "teacher-1", username: "teacher", role: "Teacher", status: "active" });

    for (const body of [{ skip: -1 }, { skip: 1.5 }]) {
      const res = await postSummary(body, token);

      expect(res.status).toBe(422);
    }

    expect(mockGroupBy).not.toHaveBeenCalled();
  });

  it("returns 401 when no token", async () => {
    const res = await postSummary({ skip: 0, take: 10 });

    expect(res.status).toBe(401);
  });
});

describe("GoodnessService.search by name", () => {
  beforeEach(() => {
    mockStudentFindMany.mockReset();
    mockGoodnessFindMany.mockReset();
    mockGoodnessFindMany.mockResolvedValue([]);
    mockStudentFindMany.mockResolvedValue([{ id: "s1" }]);
  });

  it("passes the typed text as a value, never as part of a statement", async () => {
    const text = "x'/**/OR/**/1=1--";

    await GoodnessService.search({ fullName: text });

    const contains = { contains: text, mode: "insensitive" };
    expect(mockStudentFindMany.mock.calls[0][0].where).toEqual({
      OR: [{ studentId: contains }, { user: { account: { OR: [{ firstName: contains }, { lastName: contains }] } } }],
    });
    expect(mockGoodnessFindMany.mock.calls[0][0].where).toEqual({ studentKey: { in: ["s1"] } });
  });

  it("reads several words as a first name and a last name", async () => {
    await GoodnessService.search({ fullName: " สมหญิง  ณ อยุธยา " });

    expect(mockStudentFindMany.mock.calls[0][0].where.OR[1]).toEqual({
      user: {
        account: {
          firstName: { contains: "สมหญิง", mode: "insensitive" },
          lastName: { contains: "ณ อยุธยา", mode: "insensitive" },
        },
      },
    });
  });
});
