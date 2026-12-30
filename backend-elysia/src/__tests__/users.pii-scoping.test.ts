import { beforeEach, describe, expect, it, mock } from "bun:test";

const mockUserFindFirst = mock();
const mockUserFindUnique = mock();
const mockTeacherFindUnique = mock();
const mockStudentFindUnique = mock();

mock.module("@/libs/prisma", () => ({
  prisma: {
    user: {
      findFirst: mockUserFindFirst,
      findUnique: mockUserFindUnique,
    },
    teacher: {
      findUnique: mockTeacherFindUnique,
    },
    student: {
      findUnique: mockStudentFindUnique,
    },
  },
}));

mock.module("@/infrastructure/logging", () => ({
  logger: { info: mock(), warn: mock(), error: mock(), debug: mock() },
  createLogger: () => ({ info: mock(), warn: mock(), error: mock(), debug: mock() }),
}));

const { UserService } = await import("@/modules/users/service");

const FULL_USER_RECORD = {
  id: "u-student-1",
  username: "67001",
  password: "hashed-password",
  refreshToken: "hashed-refresh",
  accessToken: "legacy-access-token",
  expiresAt: 123456,
  email: "s@example.com",
  role: "Student",
  status: "active",
  account: {
    id: "acc-1",
    title: "นาย",
    firstName: "สมชาย",
    lastName: "ใจดี",
    idCard: "1234567890123",
    bloodType: "O",
    fatherName: "พ่อ",
    fatherPhone: "0811111111",
    phone: "0800000000",
    addressLine1: "123 บ้านทดสอบ",
  },
  student: { id: "s-1", classroom: { id: "c-1", name: "ปวช.1/1" } },
  teacher: null,
};

describe("UserService PII scoping", () => {
  beforeEach(() => {
    for (const fn of [mockUserFindFirst, mockUserFindUnique, mockTeacherFindUnique, mockStudentFindUnique]) {
      fn.mockReset();
    }
    mockUserFindFirst.mockResolvedValue({ id: "u-student-1", username: "67001" });
    mockUserFindUnique.mockResolvedValue(FULL_USER_RECORD);
  });

  it("strips accessToken, expiresAt, password, and refreshToken from getUserById", async () => {
    const result = (await UserService.getUserById("u-student-1")) as Record<string, unknown>;
    expect(result).not.toHaveProperty("password");
    expect(result).not.toHaveProperty("refreshToken");
    expect(result).not.toHaveProperty("accessToken");
    expect(result).not.toHaveProperty("expiresAt");
  });

  it("uses safe non-sensitive select when requester is neither self nor accounts.read", async () => {
    await UserService.getUserByIdentifier("u-student-1", {
      requesterId: "u-teacher-1",
      canReadAccounts: false,
    });

    const args = mockUserFindUnique.mock.calls[0]?.[0] as {
      select?: { account?: { select?: Record<string, boolean> } };
      include?: unknown;
    };
    expect(args.include).toBeUndefined();
    expect(args.select?.account?.select).not.toHaveProperty("idCard");
    expect(args.select?.account?.select).not.toHaveProperty("bloodType");
    expect(args.select?.account?.select).not.toHaveProperty("fatherPhone");
    expect(args.select?.account?.select).not.toHaveProperty("addressLine1");
  });

  it("masks idCard and strips secrets when accounts.read views another user", async () => {
    const result = (await UserService.getUserByIdentifier("u-student-1", {
      requesterId: "u-admin-1",
      canReadAccounts: true,
    })) as { account?: { idCard?: string | null }; accessToken?: unknown; expiresAt?: unknown };

    expect(result.account?.idCard).toBe("x-xxxx-xxxxx-x-23");
    expect(result).not.toHaveProperty("accessToken");
    expect(result).not.toHaveProperty("expiresAt");
    expect(result).not.toHaveProperty("password");
    expect(result).not.toHaveProperty("refreshToken");
  });

  it("returns unmasked own account (without secrets) when viewing self", async () => {
    const result = (await UserService.getUserByIdentifier("u-student-1", {
      requesterId: "u-student-1",
      canReadAccounts: false,
    })) as { account?: { idCard?: string | null }; accessToken?: unknown; expiresAt?: unknown };

    expect(result.account?.idCard).toBe("1234567890123");
    expect(result).not.toHaveProperty("accessToken");
    expect(result).not.toHaveProperty("expiresAt");
  });
});
