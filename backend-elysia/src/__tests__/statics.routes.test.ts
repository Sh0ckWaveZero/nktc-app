import { describe, it, expect, mock, beforeEach } from "bun:test";

process.env.JWT_SECRET = "test-jwt-secret-minimum-32-chars!!";

const mockUserFindUnique = mock();
const mockRolePermissionFindUnique = mock();
const mockGoodnessFindFirst = mock();
const mockBadnessFindFirst = mock();
const mockVisitFindFirst = mock();
const mockTeacherFindFirst = mock();
const mockTeacherOnClassroomFindFirst = mock();
const mockStudentFindFirst = mock();
const mockGetFile = mock();

mock.module("@/libs/prisma", () => ({
  prisma: {
    user: { findUnique: mockUserFindUnique },
    rolePermisssion: { findUnique: mockRolePermissionFindUnique },
    goodnessIndividual: { findFirst: mockGoodnessFindFirst },
    badnessIndividual: { findFirst: mockBadnessFindFirst },
    visitStudent: { findFirst: mockVisitFindFirst },
    teacher: { findFirst: mockTeacherFindFirst },
    teacherOnClassroom: { findFirst: mockTeacherOnClassroomFindFirst },
    student: { findFirst: mockStudentFindFirst },
  },
}));

mock.module("@/libs/storage", () => ({
  storage: { getFile: mockGetFile },
}));

mock.module("@/infrastructure/logging", () => ({
  logger: { info: mock(), warn: mock(), error: mock(), debug: mock() },
  createLogger: () => ({ info: mock(), warn: mock(), error: mock(), debug: mock() }),
}));

const { Elysia } = await import("elysia");
const { jwt } = await import("@elysiajs/jwt");
const { errorHandler } = await import("@/plugins/error-handler");
const { statics } = await import("@/modules/statics");

const testApp = new Elysia().use(errorHandler).use(statics);

const USERS: Record<string, { id: string; username: string; role: string; status: string }> = {
  "admin-1": { id: "admin-1", username: "admin", role: "Admin", status: "active" },
  "teacher-1": { id: "teacher-1", username: "t1", role: "Teacher", status: "active" },
  "teacher-2": { id: "teacher-2", username: "t2", role: "Teacher", status: "active" },
  "student-user-1": { id: "student-user-1", username: "67001", role: "Student", status: "active" },
  "student-user-2": { id: "student-user-2", username: "67002", role: "Student", status: "active" },
};

async function signToken(payload: Record<string, string | number | boolean>): Promise<string> {
  const res = await new Elysia()
    .use(jwt({ name: "jwt", secret: process.env.JWT_SECRET! }))
    .get("/sign", ({ jwt }) => jwt.sign(payload))
    .handle(new Request("http://localhost/sign"));
  return res.text();
}

async function getAs(userId: string, path: string) {
  const token = await signToken({ sub: userId });
  return testApp.handle(
    new Request(`http://localhost${path}`, { headers: { Authorization: `Bearer ${token}` } }),
  );
}

describe("GET /statics", () => {
  beforeEach(() => {
    for (const fn of [
      mockGetFile,
      mockUserFindUnique,
      mockRolePermissionFindUnique,
      mockGoodnessFindFirst,
      mockBadnessFindFirst,
      mockVisitFindFirst,
      mockTeacherFindFirst,
      mockTeacherOnClassroomFindFirst,
      mockStudentFindFirst,
    ]) {
      fn.mockReset();
    }

    mockUserFindUnique.mockImplementation(({ where }: { where: { id: string } }) => USERS[where.id] ?? null);
    mockRolePermissionFindUnique.mockResolvedValue(null);
    mockGoodnessFindFirst.mockResolvedValue({
      studentKey: "student-1",
      createdBy: "teacher-1",
      classroomId: "class-1",
    });
    mockBadnessFindFirst.mockResolvedValue({
      studentKey: "student-1",
      createdBy: "teacher-1",
      classroomId: "class-1",
    });
    mockVisitFindFirst.mockResolvedValue({
      studentKey: "student-1",
      createdBy: "teacher-1",
      classroomId: "class-1",
    });
    mockTeacherFindFirst.mockImplementation(({ where }: { where: { userId: string } }) =>
      where.userId === "teacher-1" ? { id: "t-rec-1" } : { id: "t-rec-2" },
    );
    mockTeacherOnClassroomFindFirst.mockImplementation(({ where }: { where: { teacherId: string; classroomId: string } }) =>
      where.teacherId === "t-rec-1" && where.classroomId === "class-1" ? { id: "toc-1" } : null,
    );
    mockStudentFindFirst.mockImplementation(({ where }: { where: { userId: string } }) =>
      where.userId === "student-user-1" ? { id: "student-1" } : { id: "student-2" },
    );
    mockGetFile.mockResolvedValue(Buffer.from("img"));
  });

  it("serves an avatar stored one folder deep to signed-in users", async () => {
    const res = await getAs("teacher-1", "/statics/avatars/a.webp");
    expect(res.status).toBe(200);
    expect(mockGetFile).toHaveBeenCalledWith("avatars/a.webp");
    expect(res.headers.get("content-type")).toBe("image/webp");
  });

  it("serves a goodness image to its creator teacher and owning student", async () => {
    const teacherRes = await getAs("teacher-1", "/statics/goodness-individual/images/e131d57d.webp");
    expect(teacherRes.status).toBe(200);
    expect(mockGetFile).toHaveBeenCalledWith("goodness-individual/images/e131d57d.webp");
    expect(teacherRes.headers.get("content-disposition")).toBe('inline; filename="e131d57d.webp"');

    const studentRes = await getAs("student-user-1", "/statics/goodness-individual/images/e131d57d.webp");
    expect(studentRes.status).toBe(200);
  });

  it("denies a goodness image to another student or a non-advisor teacher", async () => {
    expect((await getAs("student-user-2", "/statics/goodness-individual/images/e131d57d.webp")).status).toBe(403);
    expect((await getAs("teacher-2", "/statics/goodness-individual/images/e131d57d.webp")).status).toBe(403);
    expect(mockGetFile).not.toHaveBeenCalled();
  });

  it("denies a home visit image to students and non-advisor teachers, allows advisor and admin", async () => {
    expect((await getAs("student-user-1", "/statics/visits/home-1.webp")).status).toBe(403);
    expect((await getAs("teacher-2", "/statics/visits/home-1.webp")).status).toBe(403);
    expect(mockGetFile).not.toHaveBeenCalled();

    expect((await getAs("teacher-1", "/statics/visits/home-1.webp")).status).toBe(200);
    expect((await getAs("admin-1", "/statics/visits/home-1.webp")).status).toBe(200);
  });

  it("downloads an authorized file stored in a subfolder as an attachment", async () => {
    const res = await getAs("teacher-1", "/statics/goodness-individual/images/e131d57d.webp/download");
    expect(res.status).toBe(200);
    expect(mockGetFile).toHaveBeenCalledWith("goodness-individual/images/e131d57d.webp");
    expect(res.headers.get("content-disposition")).toBe('attachment; filename="e131d57d.webp"');
  });

  it("still downloads an avatar stored one folder deep", async () => {
    const res = await getAs("teacher-1", "/statics/avatars/a.webp/download");
    expect(res.status).toBe(200);
    expect(mockGetFile).toHaveBeenCalledWith("avatars/a.webp");
  });

  it.each(["/statics/a/b%2F..%2F..%2Fc.webp", "/statics/a/..%2Fsecret.txt", "/statics/.hidden/x.webp"])(
    "rejects unsafe path %s",
    async (path) => {
      const res = await getAs("teacher-1", path);
      expect(res.status).toBe(400);
      expect(mockGetFile).not.toHaveBeenCalled();
    },
  );

  it("returns 404 when a protected file has no owning record in the database", async () => {
    mockGoodnessFindFirst.mockResolvedValue(null);
    const res = await getAs("teacher-1", "/statics/goodness-individual/images/missing.webp");
    expect(res.status).toBe(404);
    expect(mockGetFile).not.toHaveBeenCalled();
  });

  it("returns 404 when the object does not exist in storage", async () => {
    mockGetFile.mockRejectedValue(new Error("NoSuchKey"));
    const res = await getAs("teacher-1", "/statics/goodness-individual/images/e131d57d.webp");
    expect(res.status).toBe(404);
  });

  it("requires authentication", async () => {
    const res = await testApp.handle(new Request("http://localhost/statics/goodness-individual/images/a.webp"));
    expect(res.status).toBe(401);
  });
});
