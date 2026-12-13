import { describe, it, expect, mock, beforeEach } from "bun:test";

process.env.JWT_SECRET = "test-jwt-secret-minimum-32-chars!!";

const mockUserFindUnique = mock();
const mockGetFile = mock();

mock.module("@/libs/prisma", () => ({
  prisma: { user: { findUnique: mockUserFindUnique } },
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

async function signToken(payload: Record<string, unknown>): Promise<string> {
  const res = await new Elysia()
    .use(jwt({ name: "jwt", secret: process.env.JWT_SECRET! }))
    .get("/sign", ({ jwt }: { jwt: { sign: (p: unknown) => Promise<string> } }) =>
      jwt.sign(payload),
    )
    .handle(new Request("http://localhost/sign"));
  return res.text();
}

async function get(path: string) {
  const token = await signToken({ sub: "teacher-1" });
  return testApp.handle(
    new Request(`http://localhost${path}`, { headers: { Authorization: `Bearer ${token}` } }),
  );
}

describe("GET /statics", () => {
  beforeEach(() => {
    mockGetFile.mockReset();
    mockUserFindUnique.mockReset();
    mockUserFindUnique.mockResolvedValue({ id: "teacher-1", username: "t", role: "Teacher", status: "active" });
    mockGetFile.mockResolvedValue(Buffer.from("img"));
  });

  it("serves a file stored one folder deep", async () => {
    const res = await get("/statics/avatars/a.webp");
    expect(res.status).toBe(200);
    expect(mockGetFile).toHaveBeenCalledWith("avatars/a.webp");
    expect(res.headers.get("content-type")).toBe("image/webp");
  });

  it("serves a file stored in a subfolder", async () => {
    const res = await get("/statics/goodness-individual/images/e131d57d.webp");
    expect(res.status).toBe(200);
    expect(mockGetFile).toHaveBeenCalledWith("goodness-individual/images/e131d57d.webp");
    expect(res.headers.get("content-disposition")).toBe('inline; filename="e131d57d.webp"');
  });

  it("downloads a file stored in a subfolder as an attachment", async () => {
    const res = await get("/statics/goodness-individual/images/e131d57d.webp/download");
    expect(res.status).toBe(200);
    expect(mockGetFile).toHaveBeenCalledWith("goodness-individual/images/e131d57d.webp");
    expect(res.headers.get("content-disposition")).toBe('attachment; filename="e131d57d.webp"');
  });

  it("still downloads a file stored one folder deep", async () => {
    const res = await get("/statics/avatars/a.webp/download");
    expect(res.status).toBe(200);
    expect(mockGetFile).toHaveBeenCalledWith("avatars/a.webp");
  });

  it.each(["/statics/a/b%2F..%2F..%2Fc.webp", "/statics/a/..%2Fsecret.txt", "/statics/.hidden/x.webp"])(
    "rejects unsafe path %s",
    async (path) => {
      const res = await get(path);
      expect(res.status).toBe(400);
      expect(mockGetFile).not.toHaveBeenCalled();
    },
  );

  it("returns 404 when the object does not exist", async () => {
    mockGetFile.mockRejectedValue(new Error("NoSuchKey"));
    const res = await get("/statics/goodness-individual/images/missing.webp");
    expect(res.status).toBe(404);
  });

  it("requires authentication", async () => {
    const res = await testApp.handle(new Request("http://localhost/statics/goodness-individual/images/a.webp"));
    expect(res.status).toBe(401);
  });
});
