import { beforeEach, describe, expect, it, mock } from "bun:test";

const mockUserFindUnique = mock();
const mockUserCreate = mock();
const mockTeacherFindUnique = mock();
const mockTeacherUpdate = mock();
const mockAccountFindUnique = mock();
const mockAccountUpdate = mock();
const mockUserUpdate = mock();

const mockTx = {
  teacher: {
    findUnique: mockTeacherFindUnique,
    update: mockTeacherUpdate,
  },
  account: {
    findUnique: mockAccountFindUnique,
    update: mockAccountUpdate,
  },
  user: {
    update: mockUserUpdate,
  },
};

const mockPrisma = {
  user: {
    findUnique: mockUserFindUnique,
    create: mockUserCreate,
  },
  teacher: {
    findUnique: mockTeacherFindUnique,
  },
  $transaction: mock(async (callback: (tx: typeof mockTx) => Promise<unknown>) => callback(mockTx)),
};

mock.module("@/libs/prisma", () => ({
  prisma: mockPrisma,
  unscopedPrisma: mockPrisma,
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

const SAMPLE_AVATAR = "data:image/webp;base64,dGVzdA==";

describe("TeacherService avatar persistence", () => {
  beforeEach(() => {
    mockUserFindUnique.mockReset();
    mockUserCreate.mockReset();
    mockTeacherFindUnique.mockReset();
    mockTeacherUpdate.mockReset();
    mockAccountFindUnique.mockReset();
    mockAccountUpdate.mockReset();
    mockUserUpdate.mockReset();
  });

  it("persists avatar when creating a teacher", async () => {
    mockUserFindUnique.mockResolvedValueOnce(null);
    mockUserCreate.mockResolvedValueOnce({ id: "u-1", teacher: { id: "t-1" } });

    await TeacherService.create({
      user: { id: "admin-1" },
      teacher: {
        username: "nk010",
        password: "Password123!",
        firstName: "สมหญิง",
        lastName: "ใจดี",
        role: "Teacher",
        status: "Active",
        avatar: SAMPLE_AVATAR,
      },
    });

    const createArgs = mockUserCreate.mock.calls[0][0];
    expect(createArgs.data.account.create.avatar).toBe(SAMPLE_AVATAR);
  });

  it("stores null avatar when omitted during teacher creation", async () => {
    mockUserFindUnique.mockResolvedValueOnce(null);
    mockUserCreate.mockResolvedValueOnce({ id: "u-2", teacher: { id: "t-2" } });

    await TeacherService.create({
      user: { id: "admin-1" },
      teacher: {
        username: "nk011",
        password: "Password123!",
        firstName: "สมชาย",
        lastName: "ใจดี",
        role: "Teacher",
        status: "Active",
      },
    });

    const createArgs = mockUserCreate.mock.calls[0][0];
    expect(createArgs.data.account.create.avatar).toBeNull();
  });

  it("updates account avatar when provided in update payload", async () => {
    mockTeacherFindUnique
      .mockResolvedValueOnce({ userId: "u-1" })
      .mockResolvedValueOnce({ id: "t-1", user: { id: "u-1", account: { id: "a-1", avatar: SAMPLE_AVATAR } } });
    mockAccountFindUnique.mockResolvedValueOnce({ userId: "u-1" });
    mockAccountUpdate.mockResolvedValueOnce({});
    mockUserUpdate.mockResolvedValueOnce({});
    mockTeacherUpdate.mockResolvedValueOnce({});

    await TeacherService.update("t-1", {
      user: { id: "admin-1" },
      teacher: { id: "t-1", jobTitle: "ข้าราชการ", status: "active" },
      account: { id: "a-1", avatar: SAMPLE_AVATAR },
    });

    expect(mockAccountUpdate).toHaveBeenCalledWith({
      where: { userId: "u-1" },
      data: expect.objectContaining({ avatar: SAMPLE_AVATAR, updatedBy: "admin-1" }),
    });
  });

  it("clears account avatar when null is sent and omits it when undefined", async () => {
    mockTeacherFindUnique
      .mockResolvedValueOnce({ userId: "u-1" })
      .mockResolvedValueOnce({ id: "t-1", user: { id: "u-1", account: { id: "a-1", avatar: null } } });
    mockAccountFindUnique.mockResolvedValueOnce({ userId: "u-1" });
    mockAccountUpdate.mockResolvedValueOnce({});
    mockUserUpdate.mockResolvedValueOnce({});
    mockTeacherUpdate.mockResolvedValueOnce({});

    await TeacherService.update("t-1", {
      user: { id: "admin-1" },
      teacher: { id: "t-1", jobTitle: "ข้าราชการ", status: "active" },
      account: { id: "a-1", avatar: null },
    });

    expect(mockAccountUpdate.mock.calls[0][0].data.avatar).toBeNull();

    mockTeacherFindUnique
      .mockResolvedValueOnce({ userId: "u-1" })
      .mockResolvedValueOnce({ id: "t-1", user: { id: "u-1", account: { id: "a-1", avatar: null } } });
    mockAccountFindUnique.mockResolvedValueOnce({ userId: "u-1" });

    await TeacherService.update("t-1", {
      user: { id: "admin-1" },
      teacher: { id: "t-1", jobTitle: "ข้าราชการ", status: "active" },
      account: { id: "a-1", firstName: "มานะ" },
    });

    const secondUpdateData = mockAccountUpdate.mock.calls[1][0].data;
    expect(Object.hasOwn(secondUpdateData, "avatar")).toBe(false);
    expect(secondUpdateData.firstName).toBe("มานะ");
  });
});
