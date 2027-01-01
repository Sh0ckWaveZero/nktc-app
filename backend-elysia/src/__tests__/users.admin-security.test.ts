import { describe, it, expect, mock, beforeEach } from "bun:test";

process.env.JWT_SECRET = "test-jwt-secret-minimum-32-chars!!";

// --- Prisma mocks ---
const mockUserFindUnique = mock();
const mockUserFindFirst = mock();
const mockUserFindMany = mock();
const mockUserCreate = mock();
const mockUserFindUniqueOrThrow = mock();
const mockUserUpdate = mock();
const mockAccountFindUnique = mock();
const mockAccountCreate = mock();
const mockAccountUpdate = mock();
const mockAuthAccountFindFirst = mock();
const mockAuthAccountCreate = mock();
const mockAuthAccountUpdate = mock();
const mockAuthUserFindUnique = mock();
const mockAuthUserCreate = mock();
const mockAuthTwoFactorCount = mock();
const mockAuthPasskeyCount = mock();
const mockAuthSessionCount = mock();
const mockAuthTwoFactorDeleteMany = mock();
const mockAuthPasskeyDeleteMany = mock();
const mockAuthSessionDeleteMany = mock();
const mockAuthUserUpdate = mock();
const mockAuditLogCreate = mock();
const mockAuditLogFindMany = mock();
const mockAuditLogCount = mock();
const mockTeacherFindUnique = mock();
const mockStudentFindUnique = mock();

// Transaction callback receives a client-like object; reuse the same mocks
const txMock = {
	user: { create: mockUserCreate, update: mockUserUpdate, findUniqueOrThrow: mockUserFindUniqueOrThrow },
	account: { findUnique: mockAccountFindUnique, create: mockAccountCreate, update: mockAccountUpdate },
	authAccount: { findFirst: mockAuthAccountFindFirst, create: mockAuthAccountCreate, update: mockAuthAccountUpdate },
	authTwoFactor: { deleteMany: mockAuthTwoFactorDeleteMany },
	authPasskey: { deleteMany: mockAuthPasskeyDeleteMany },
	authSession: { deleteMany: mockAuthSessionDeleteMany },
	authUser: { findUnique: mockAuthUserFindUnique, create: mockAuthUserCreate, update: mockAuthUserUpdate },
};

const mockTransaction = mock(async (cb: (tx: typeof txMock) => Promise<unknown>) =>
	cb(txMock),
);

mock.module("@/libs/prisma", () => ({
	prisma: {
		rolePermisssion: { findUnique: async () => null },
		systemSetting: { findFirst: async () => null },
		user: {
			count: async () => 1,
			findUnique: mockUserFindUnique,
			findFirst: mockUserFindFirst,
			findMany: mockUserFindMany,
			findUniqueOrThrow: mockUserFindUniqueOrThrow,
			create: mockUserCreate,
			update: mockUserUpdate,
		},
		account: {
			findMany: async () => [{ title: "นาย" }, { title: null }],
			findUnique: mockAccountFindUnique,
			create: mockAccountCreate,
			update: mockAccountUpdate,
		},
		teacher: { findUnique: mockTeacherFindUnique },
		student: { findUnique: mockStudentFindUnique },
		authUser: { findUnique: mockAuthUserFindUnique, create: mockAuthUserCreate, update: mockAuthUserUpdate },
		authAccount: { findFirst: mockAuthAccountFindFirst, create: mockAuthAccountCreate, update: mockAuthAccountUpdate },
		authTwoFactor: { count: mockAuthTwoFactorCount, deleteMany: mockAuthTwoFactorDeleteMany },
		authPasskey: { count: mockAuthPasskeyCount, deleteMany: mockAuthPasskeyDeleteMany },
		authSession: { count: mockAuthSessionCount, deleteMany: mockAuthSessionDeleteMany },
		auditLog: { create: mockAuditLogCreate, findMany: mockAuditLogFindMany, count: mockAuditLogCount },
		$transaction: mockTransaction,
	},
}));

mock.module("@/infrastructure/logging", () => ({
	logger: { info: mock(), warn: mock(), error: mock(), debug: mock() },
	createLogger: () => ({ info: mock(), warn: mock(), error: mock(), debug: mock() }),
}));

const { Elysia } = await import("elysia");
const { jwt } = await import("@elysiajs/jwt");
const { authGuard } = await import("@/middleware/auth");
const { errorHandler } = await import("@/plugins/error-handler");
const { accessPolicy } = await import("@/middleware/access-policy");
const { users } = await import("@/modules/users");
const { auditLog } = await import("@/modules/audit-log");
const { UserService } = await import("@/modules/users/service");

// Real users module mounted with error handler
const testApp = new Elysia().use(errorHandler).use(authGuard).use(accessPolicy).use(users).use(auditLog);

async function signToken(payload: Record<string, string | number | boolean>): Promise<string> {
	const res = await new Elysia()
		.use(jwt({ name: "jwt", secret: process.env.JWT_SECRET! }))
		.get("/sign", ({ jwt }) => jwt.sign(payload))
		.handle(new Request("http://localhost/sign"));
	return res.text();
}

/** ตั้งค่าให้ authGuard ยืนยัน user ตาม role */
function mockAuthUser(sub: string, username: string, role: string) {
	mockUserFindUnique.mockResolvedValueOnce({ id: sub, username, role, status: "active" });
}

describe("users admin security routes", () => {
	beforeEach(() => {
		mockUserFindUnique.mockReset();
		mockUserFindFirst.mockReset();
		mockUserCreate.mockReset();
		mockUserFindUniqueOrThrow.mockReset();
		mockUserUpdate.mockReset();
		mockAccountFindUnique.mockReset();
		mockAccountCreate.mockReset();
		mockAccountUpdate.mockReset();
		mockAuthAccountFindFirst.mockReset();
		mockAuthAccountCreate.mockReset();
		mockAuthAccountUpdate.mockReset();
		mockAuthUserFindUnique.mockReset();
		mockAuthUserCreate.mockReset();
		mockAuthTwoFactorCount.mockReset();
		mockAuthPasskeyCount.mockReset();
		mockAuthSessionCount.mockReset();
		mockAuthTwoFactorDeleteMany.mockReset();
		mockAuthPasskeyDeleteMany.mockReset();
		mockAuthSessionDeleteMany.mockReset();
		mockAuthUserUpdate.mockReset();
		mockAuditLogCreate.mockReset();
		mockTeacherFindUnique.mockReset();
		mockStudentFindUnique.mockReset();
		mockTransaction.mockReset();
		// Re-bind default transaction executor after reset
		mockTransaction.mockImplementation(async (cb: (tx: typeof txMock) => Promise<unknown>) =>
			cb(txMock),
		);
	});

	describe("GET /users", () => {
		it("rejects users without accounts.read", async () => {
			const token = await signToken({ sub: "t1", username: "teacher", roles: "Teacher" });
			mockAuthUser("t1", "teacher", "Teacher");
			const res = await testApp.handle(new Request("http://localhost/users", { headers: { Authorization: `Bearer ${token}` } }));
			expect(res.status).toBe(403);
		});

		it("lists standalone users and selects only directory fields", async () => {
			const token = await signToken({ sub: "a1", username: "admin", roles: "Admin" });
			mockAuthUser("a1", "admin", "Admin");
			const row = {
				id: "a1",
				username: "admin",
				role: "Admin",
				account: null,
				authUser: { twoFactorEnabled: true, _count: { passkeys: 1 } },
			};
			mockUserFindMany.mockResolvedValueOnce([row]);
			const res = await testApp.handle(new Request("http://localhost/users?q=admin&skip=0&take=25&role=Admin", { headers: { Authorization: `Bearer ${token}` } }));
			expect(res.status).toBe(200);
			const json = (await res.json()) as {
				rows: unknown[];
				total: number;
				summary: Record<string, number>;
				policy: Record<string, unknown>;
			};
			expect(json.total).toBe(1);
			expect(json.rows).toEqual([{ ...row, accountState: "active", inactiveDays: null }]);
			expect(json.summary).toEqual({
				total: 1,
				active: 1,
				locked: 1,
				inactive: 1,
				mustChangePassword: 1,
			});
			expect(json.policy).toEqual({
				inactiveLockEnabled: true,
				inactiveLockDays: 30,
				inactiveLockActivatedAt: null,
			});
			expect(mockUserFindMany.mock.calls.at(-1)?.[0].where.role).toBe("Admin");
			expect(mockUserFindMany.mock.calls.at(-1)?.[0].select).toEqual({
				id: true,
				username: true,
				email: true,
				role: true,
				status: true,
				mustChangePassword: true,
				passwordChangedAt: true,
				lastLoginAt: true,
				lockedAt: true,
				lockedReason: true,
				unlockedAt: true,
				unlockedBy: true,
				createdAt: true,
				account: { select: { title: true, firstName: true, lastName: true, avatar: true } },
				authUser: { select: { twoFactorEnabled: true, _count: { select: { passkeys: true } } } },
			});
		});

		it("filters users by status and security flags", async () => {
			const token = await signToken({ sub: "a-filter-1", username: "admin-filter", roles: "Admin" });
			mockAuthUser("a-filter-1", "admin-filter", "Admin");
			mockUserFindMany.mockResolvedValueOnce([]);
			const res = await testApp.handle(
				new Request("http://localhost/users?status=active&security=mfa", {
					headers: { Authorization: `Bearer ${token}` },
				}),
			);
			expect(res.status).toBe(200);
			const activeMfaWhere = mockUserFindMany.mock.calls.at(-1)?.[0].where;
			expect(activeMfaWhere.AND).toContainEqual({
				lockedAt: null,
				mustChangePassword: false,
				OR: [{ status: null }, { status: { equals: "active", mode: "insensitive" } }],
			});
			expect(activeMfaWhere.AND).toContainEqual({ authUser: { is: { twoFactorEnabled: true } } });

			mockUserFindMany.mockResolvedValueOnce([]);
			const res2 = await testApp.handle(
				new Request("http://localhost/users?status=inactive&security=no_mfa", {
					headers: { Authorization: `Bearer ${token}` },
				}),
			);
			expect(res2.status).toBe(200);
			const inactiveWhere = mockUserFindMany.mock.calls.at(-1)?.[0].where;
			expect(inactiveWhere.AND).toContainEqual({ status: { equals: "inactive", mode: "insensitive" } });
			expect(inactiveWhere.AND).toContainEqual({
				OR: [
					{ authUser: { is: null } },
					{ authUser: { is: { twoFactorEnabled: false } } },
					{ authUser: { is: { twoFactorEnabled: null } } },
				],
			});

			mockUserFindMany.mockResolvedValueOnce([]);
			const res3 = await testApp.handle(
				new Request("http://localhost/users?security=passkey", {
					headers: { Authorization: `Bearer ${token}` },
				}),
			);
			expect(res3.status).toBe(200);
			expect(mockUserFindMany.mock.calls.at(-1)?.[0].where.AND).toContainEqual({
				authUser: { is: { passkeys: { some: {} } } },
			});
		});
	});

	describe("POST /users and PATCH /users/:id", () => {
		it("creates a user with AuthUser and Better Auth credential account", async () => {
			const token = await signToken({ sub: "a-1", username: "admin", roles: "Admin" });
			mockAuthUser("a-1", "admin", "Admin");
			mockUserFindUnique.mockResolvedValueOnce(null);
			mockUserCreate.mockResolvedValueOnce({ id: "u-new", username: "Admin02" });
			const createdRow = {
				id: "u-new",
				username: "Admin02",
				email: null,
				role: "Admin",
				status: "active",
				account: { title: "นาย", firstName: "ทดสอบ", lastName: "ระบบ" },
				authUser: { twoFactorEnabled: false, _count: { passkeys: 0 } },
			};
			mockUserFindUniqueOrThrow.mockResolvedValueOnce(createdRow);

			const res = await testApp.handle(
				new Request("http://localhost/users", {
					method: "POST",
					headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
					body: JSON.stringify({
						username: "Admin02",
						password: "StrongPassword123!",
						role: "Admin",
						title: "นาย",
						firstName: "ทดสอบ",
						lastName: "ระบบ",
					}),
				}),
			);
			expect(res.status).toBe(201);
			expect(await res.json()).toEqual(createdRow);
			expect(mockAccountCreate).toHaveBeenCalledTimes(1);
			expect(mockAuthUserCreate).toHaveBeenCalledTimes(1);
			expect(mockAuthAccountCreate).toHaveBeenCalledTimes(1);
		});

		it("prevents an admin from suspending or demoting themselves", async () => {
			const token = await signToken({ sub: "a-1", username: "admin", roles: "Admin" });
			mockAuthUser("a-1", "admin", "Admin");
			mockUserFindFirst.mockResolvedValueOnce({ id: "a-1", username: "admin" });

			const suspendRes = await testApp.handle(
				new Request("http://localhost/users/a-1", {
					method: "PATCH",
					headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
					body: JSON.stringify({ status: "inactive" }),
				}),
			);
			expect(suspendRes.status).toBe(400);

			mockAuthUser("a-1", "admin", "Admin");
			mockUserFindFirst.mockResolvedValueOnce({ id: "a-1", username: "admin" });
			const demoteRes = await testApp.handle(
				new Request("http://localhost/users/a-1", {
					method: "PATCH",
					headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
					body: JSON.stringify({ role: "Teacher" }),
				}),
			);
			expect(demoteRes.status).toBe(400);
		});

		it("suspends another user and revokes their sessions", async () => {
			const token = await signToken({ sub: "a-1", username: "admin", roles: "Admin" });
			mockAuthUser("a-1", "admin", "Admin");
			mockUserFindFirst.mockResolvedValueOnce({ id: "u-2", username: "target" });
			mockUserFindUniqueOrThrow.mockResolvedValueOnce({
				id: "u-2",
				username: "target",
				email: null,
				role: "Teacher",
				status: "inactive",
				account: null,
				authUser: null,
			});

			const res = await testApp.handle(
				new Request("http://localhost/users/u-2", {
					method: "PATCH",
					headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
					body: JSON.stringify({ status: "inactive" }),
				}),
			);
			expect(res.status).toBe(200);
			expect(mockUserUpdate).toHaveBeenCalledWith(
				expect.objectContaining({ where: { id: "u-2" }, data: expect.objectContaining({ status: "inactive", refreshToken: null }) }),
			);
			expect(mockAuthSessionDeleteMany).toHaveBeenCalledWith({ where: { userId: "u-2" } });
		});
	});

	describe("PUT /users/update/password", () => {
		it("verifies current password, syncs Better Auth credential hash, clears refreshToken, and revokes sessions", async () => {
			const currentPassword = "OldPassword123!";
			const newPassword = "NewPassword456!";
			const currentHash = await Bun.password.hash(currentPassword);
			const token = await signToken({ sub: "u-1", username: "teacher1", roles: "Teacher" });
			mockAuthUser("u-1", "teacher1", "Teacher");
			mockUserFindUnique.mockResolvedValueOnce({ id: "u-1", username: "teacher1", password: currentHash });
			mockAuthAccountFindFirst.mockResolvedValueOnce({ id: "acc-1" });
			mockAuthSessionDeleteMany.mockResolvedValueOnce({ count: 1 });

			const res = await testApp.handle(
				new Request("http://localhost/users/update/password", {
					method: "PUT",
					headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
					body: JSON.stringify({ currentPassword, newPassword, confirmPassword: newPassword }),
				}),
			);
			expect(res.status).toBe(200);
			const updateArg = mockUserUpdate.mock.calls.at(-1)?.[0];
			expect(updateArg.data.refreshToken).toBeNull();
			expect(await Bun.password.verify(newPassword, updateArg.data.password)).toBe(true);
			expect(mockAuthAccountUpdate).toHaveBeenCalledWith({
				where: { id: "acc-1" },
				data: { password: updateArg.data.password },
			});
			expect(mockAuthSessionDeleteMany).toHaveBeenCalledWith({ where: { userId: "u-1" } });
		});
	});

	describe("PUT /users/update/password/:id", () => {
		it("returns 401 when no Authorization header", async () => {
			const res = await testApp.handle(
				new Request("http://localhost/users/update/password/u-1", {
					method: "PUT",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ newPassword: "NewPassword123!" }),
				}),
			);
			expect(res.status).toBe(401);
		});

		it("returns 403 when user lacks accounts.update", async () => {
			const token = await signToken({ sub: "t-1", username: "teacher", roles: "Teacher" });
			mockAuthUser("t-1", "teacher", "Teacher");
			const res = await testApp.handle(
				new Request("http://localhost/users/update/password/u-1", {
					method: "PUT",
					headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
					body: JSON.stringify({ newPassword: "NewPassword123!" }),
				}),
			);
			expect(res.status).toBe(403);
		});

		it("rejects passwords shorter than 8 characters", async () => {
			const token = await signToken({ sub: "a-1", username: "admin", roles: "Admin" });
			mockAuthUser("a-1", "admin", "Admin");
			const res = await testApp.handle(
				new Request("http://localhost/users/update/password/u-1", {
					method: "PUT",
					headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
					body: JSON.stringify({ newPassword: "short" }),
				}),
			);
			expect(res.status).toBe(400);
			expect(mockUserUpdate).not.toHaveBeenCalled();
		});

		it("rejects mismatched confirmPassword", async () => {
			const token = await signToken({ sub: "a-1", username: "admin", roles: "Admin" });
			mockAuthUser("a-1", "admin", "Admin");
			const res = await testApp.handle(
				new Request("http://localhost/users/update/password/u-1", {
					method: "PUT",
					headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
					body: JSON.stringify({ newPassword: "NewPassword123!", confirmPassword: "DifferentPassword!" }),
				}),
			);
			expect(res.status).toBe(400);
			expect(mockUserUpdate).not.toHaveBeenCalled();
		});

		it("updates legacy and Better Auth password hashes, revokes sessions, and audits without plaintext", async () => {
			const secret = "NewPassword123!";
			const token = await signToken({ sub: "a-1", username: "admin", roles: "Admin" });
			mockAuthUser("a-1", "admin", "Admin");
			mockUserFindFirst.mockResolvedValueOnce({ id: "u-1", username: "target" });
			mockAuthAccountFindFirst.mockResolvedValueOnce({ id: "acc-1" });
			mockAuthSessionDeleteMany.mockResolvedValueOnce({ count: 2 });

			const res = await testApp.handle(
				new Request("http://localhost/users/update/password/u-1", {
					method: "PUT",
					headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
					body: JSON.stringify({ newPassword: secret, confirmPassword: secret }),
				}),
			);
			expect(res.status).toBe(200);
			expect(await res.json()).toEqual({ message: "password_update_success", revokedSessions: 2 });

			const userUpdateArg = mockUserUpdate.mock.calls.at(-1)?.[0];
			expect(userUpdateArg.where).toEqual({ id: "u-1" });
			expect(userUpdateArg.data.refreshToken).toBeNull();
			expect(userUpdateArg.data.password).not.toBe(secret);
			expect(await Bun.password.verify(secret, userUpdateArg.data.password)).toBe(true);

			expect(mockAuthAccountUpdate).toHaveBeenCalledWith({
				where: { id: "acc-1" },
				data: { password: userUpdateArg.data.password },
			});
			expect(mockAuthSessionDeleteMany).toHaveBeenCalledWith({ where: { userId: "u-1" } });

			const auditArg = mockAuditLogCreate.mock.calls.at(-1)?.[0];
			expect(auditArg.data.action).toBe("ResetPassword");
			expect(auditArg.data.recordId).toBe("u-1");
			expect(auditArg.data.createdBy).toBe("admin");
			expect(auditArg.data.detail).not.toContain(secret);
		});
	});

	describe("POST /users/:id/reset-mfa", () => {
		it("returns 401 when no Authorization header", async () => {
			const res = await testApp.handle(
				new Request("http://localhost/users/u-1/reset-mfa", { method: "POST" }),
			);
			expect(res.status).toBe(401);
		});

		it("returns 403 when user role is not Admin", async () => {
			const token = await signToken({ sub: "teacher-1", username: "teacher", roles: "Teacher" });
			mockAuthUser("teacher-1", "teacher", "Teacher");

			const res = await testApp.handle(
				new Request("http://localhost/users/u-1/reset-mfa", {
					method: "POST",
					headers: { Authorization: `Bearer ${token}` },
				}),
			);
			expect(res.status).toBe(403);
		});

		it("returns 200 and resets MFA when user is Admin", async () => {
			const token = await signToken({ sub: "admin-1", username: "admin", roles: "Admin" });
			mockAuthUser("admin-1", "admin", "Admin");
			mockUserFindFirst.mockResolvedValueOnce({ id: "u-1", username: "target" });
			mockAuthTwoFactorDeleteMany.mockResolvedValueOnce({ count: 1 });
			mockAuthSessionDeleteMany.mockResolvedValueOnce({ count: 2 });

			const res = await testApp.handle(
				new Request("http://localhost/users/u-1/reset-mfa", {
					method: "POST",
					headers: { Authorization: `Bearer ${token}` },
				}),
			);
			expect(res.status).toBe(200);
			const body = (await res.json()) as Record<string, unknown>;
			expect(body.message).toBe("mfa_reset_success");
			expect(body.twoFactorCount).toBe(1);
			expect(body.revokedSessions).toBe(2);

			// Verify transaction operations
			expect(mockAuthTwoFactorDeleteMany).toHaveBeenCalledWith({ where: { userId: "u-1" } });
			expect(mockAuthUserUpdate).toHaveBeenCalledWith({
				where: { id: "u-1" },
				data: { twoFactorEnabled: false },
			});
			expect(mockAuthSessionDeleteMany).toHaveBeenCalledWith({ where: { userId: "u-1" } });
			// Audit log written by admin username
			expect(mockAuditLogCreate).toHaveBeenCalledWith(
				expect.objectContaining({
					data: expect.objectContaining({
						action: "ResetMFA",
						recordId: "u-1",
						createdBy: "admin",
					}),
				}),
			);
		});
	});

	describe("POST /users/:id/reset-passkey", () => {
		it("returns 401 when no Authorization header", async () => {
			const res = await testApp.handle(
				new Request("http://localhost/users/u-1/reset-passkey", { method: "POST" }),
			);
			expect(res.status).toBe(401);
		});

		it("returns 403 when user role is not Admin", async () => {
			const token = await signToken({ sub: "user-1", username: "user", roles: "User" });
			mockAuthUser("user-1", "user", "User");

			const res = await testApp.handle(
				new Request("http://localhost/users/u-1/reset-passkey", {
					method: "POST",
					headers: { Authorization: `Bearer ${token}` },
				}),
			);
			expect(res.status).toBe(403);
		});

		it("returns 200 and resets passkeys when user is Admin", async () => {
			const token = await signToken({ sub: "admin-1", username: "admin", roles: "Admin" });
			mockAuthUser("admin-1", "admin", "Admin");
			mockUserFindFirst.mockResolvedValueOnce({ id: "u-1", username: "target" });
			mockAuthPasskeyDeleteMany.mockResolvedValueOnce({ count: 3 });
			mockAuthSessionDeleteMany.mockResolvedValueOnce({ count: 1 });

			const res = await testApp.handle(
				new Request("http://localhost/users/u-1/reset-passkey", {
					method: "POST",
					headers: { Authorization: `Bearer ${token}` },
				}),
			);
			expect(res.status).toBe(200);
			const body = (await res.json()) as Record<string, unknown>;
			expect(body.message).toBe("passkey_reset_success");
			expect(body.passkeyCount).toBe(3);
			expect(body.revokedSessions).toBe(1);

			expect(mockAuthPasskeyDeleteMany).toHaveBeenCalledWith({ where: { userId: "u-1" } });
			expect(mockAuthSessionDeleteMany).toHaveBeenCalledWith({ where: { userId: "u-1" } });
			expect(mockAuditLogCreate).toHaveBeenCalledWith(
				expect.objectContaining({
					data: expect.objectContaining({
						action: "ResetPasskey",
						recordId: "u-1",
						createdBy: "admin",
					}),
				}),
			);
		});
	});

	describe("GET /users/:id/security", () => {
		it("returns 401 when no Authorization header", async () => {
			const res = await testApp.handle(
				new Request("http://localhost/users/u-1/security"),
			);
			expect(res.status).toBe(401);
		});

		it("returns security status for authenticated user", async () => {
			const token = await signToken({ sub: "admin-1", username: "admin", roles: "Admin" });
			mockAuthUser("admin-1", "admin", "Admin");
			mockUserFindFirst.mockResolvedValueOnce({ id: "u-1", username: "target" });
			mockAuthUserFindUnique.mockResolvedValueOnce({ twoFactorEnabled: true });
			mockAuthTwoFactorCount.mockResolvedValueOnce(1);
			mockAuthPasskeyCount.mockResolvedValueOnce(2);
			mockAuthSessionCount.mockResolvedValueOnce(3);

			const res = await testApp.handle(
				new Request("http://localhost/users/u-1/security", {
					headers: { Authorization: `Bearer ${token}` },
				}),
			);
			expect(res.status).toBe(200);
			const body = (await res.json()) as Record<string, unknown>;
			expect(body).toEqual({
				twoFactorEnabled: true,
				twoFactorCount: 1,
				passkeyCount: 2,
				activeSessionCount: 3,
			});
		});

		it("resolves user via teacher.id fallback", async () => {
			const token = await signToken({ sub: "admin-1", username: "admin", roles: "Admin" });
			mockAuthUser("admin-1", "admin", "Admin");
			// user lookup by teacher.id misses, then resolves via teacher relation
			mockUserFindFirst.mockResolvedValueOnce(null);
			mockTeacherFindUnique.mockResolvedValueOnce({
				user: { id: "u-9", username: "teacher-user" },
			});
			mockAuthUserFindUnique.mockResolvedValueOnce({ twoFactorEnabled: false });
			mockAuthTwoFactorCount.mockResolvedValueOnce(0);
			mockAuthPasskeyCount.mockResolvedValueOnce(0);
			mockAuthSessionCount.mockResolvedValueOnce(0);

			const res = await testApp.handle(
				new Request("http://localhost/users/teacher-xyz/security", {
					headers: { Authorization: `Bearer ${token}` },
				}),
			);
			expect(res.status).toBe(200);
			const body = (await res.json()) as Record<string, unknown>;
			expect(body.twoFactorEnabled).toBe(false);
		});
	});

	describe("GET /audit-log", () => {
		const getAll = async (role: string, query = "") => {
			mockAuthUser(`all-${role}`, "a1", role);
			const token = await signToken({ sub: `all-${role}`, username: "a1", roles: role });
			return testApp.handle(
				new Request(`http://localhost/audit-log?${query}`, { headers: { Authorization: `Bearer ${token}` } }),
			);
		};

		it.each(["Teacher", "Student"])("refuses %s", async (role) => {
			mockAuditLogFindMany.mockClear();
			expect((await getAll(role)).status).toBe(403);
			expect(mockAuditLogFindMany).not.toHaveBeenCalled();
		});

		it("gives an admin everyone's logs with the name of who did each", async () => {
			const user = { id: "u9", username: "t9", role: "Teacher", account: { title: "นาย", firstName: "ก", lastName: "ข" } };
			mockUserFindMany.mockResolvedValueOnce([{ id: "u9", username: "t9" }]).mockResolvedValueOnce([user]);
			// แถวเก่าบางส่วนเก็บผู้ทำเป็น id
			mockAuditLogFindMany.mockResolvedValueOnce([
				{ id: "1", createdBy: "t9" },
				{ id: "2", createdBy: "u9" },
				{ id: "3", createdBy: "gone" },
			]);
			mockAuditLogCount.mockResolvedValueOnce(3);

			const res = await getAll("Admin", `skip=20&take=20&type=login&actor=${encodeURIComponent("นายก ข")}`);
			expect(res.status).toBe(200);
			// คำนำหน้าติดกับชื่อเหมือนที่แสดงในตาราง
			expect(mockUserFindMany.mock.calls.at(-2)?.[0].where.AND[0].OR[1].account.is.OR).toContainEqual({
				title: "นาย",
				firstName: { contains: "ก", mode: "insensitive" },
			});
			const actor = { username: "t9", name: "นายก ข", role: "Teacher" };
			const json = (await res.json()) as { data: { actor: unknown }[] };
			expect(json.data.map((row) => row.actor)).toEqual([actor, actor, null]);
			expect(mockAuditLogFindMany).toHaveBeenLastCalledWith(
				expect.objectContaining({
					skip: 20,
					take: 20,
					where: {
						action: { in: ["Login", "LoginFailed"] },
						AND: [{ OR: [{ createdBy: { in: ["u9", "t9"] } }, { createdBy: { contains: "นายก ข", mode: "insensitive" } }] }],
					},
				}),
			);
		});

		it("limits the page size", async () => {
			expect((await getAll("Admin", "take=5000")).status).toBeGreaterThanOrEqual(400);
		});
	});

	describe("GET /users/audit-logs/:username", () => {
		const getLogs = async (query: string) => {
			mockAuthUser("u1", "t1", "Teacher");
			const token = await signToken({ sub: "u1", username: "t1", roles: "Teacher" });
			return testApp.handle(
				new Request(`http://localhost/users/audit-logs/t1?${query}`, {
					headers: { Authorization: `Bearer ${token}` },
				}),
			);
		};

		it("returns one page with the full count, filtered by type and Bangkok day", async () => {
			mockAuditLogFindMany.mockResolvedValueOnce([{ id: "a1" }]);
			mockAuditLogCount.mockResolvedValueOnce(41);

			const res = await getLogs("skip=20&take=20&type=login&date=2026-12-29");

			expect(res.status).toBe(200);
			expect(await res.json()).toEqual({ data: [{ id: "a1" }], total: 41 });
			const where = {
				createdBy: { in: ["t1", "u1"] },
				action: { in: ["Login", "LoginFailed"] },
				createdAt: {
					gte: new Date("2026-12-28T17:00:00.000Z"),
					lte: new Date("2026-12-29T16:59:59.999Z"),
				},
			};
			expect(mockAuditLogFindMany).toHaveBeenLastCalledWith(
				expect.objectContaining({ where, skip: 20, take: 20 }),
			);
			expect(mockAuditLogCount).toHaveBeenLastCalledWith({ where });
		});

		it.each([
			["/users/audit-logs/t1", "Teacher"],
			["/users/audit-logs/t1", "Admin"],
			["/audit-log/t1", "Student"],
			["/audit-log/t1", "Admin"],
		])("forbids %s for another user (%s)", async (path, role) => {
			mockAuditLogFindMany.mockClear();
			const id = `other-${path}-${role}`;
			mockAuthUser(id, "someone-else", role);
			const token = await signToken({ sub: id, username: "someone-else", roles: role });

			const res = await testApp.handle(
				new Request(`http://localhost${path}`, { headers: { Authorization: `Bearer ${token}` } }),
			);

			expect(res.status).toBe(403);
			expect(mockAuditLogFindMany).not.toHaveBeenCalled();
		});

		it("returns the owner's logs from /audit-log/:username", async () => {
			mockAuditLogFindMany.mockResolvedValueOnce([{ id: "a1" }]);
			mockAuthUser("u-own", "t1", "Teacher");
			const token = await signToken({ sub: "u-own", username: "t1", roles: "Teacher" });

			const res = await testApp.handle(
				new Request("http://localhost/audit-log/t1", { headers: { Authorization: `Bearer ${token}` } }),
			);

			expect(res.status).toBe(200);
		});

		it("rejects a malformed date", async () => {
			expect((await getLogs("date=yesterday")).status).toBeGreaterThanOrEqual(400);
		});
	});

	describe("UserService.resetMfa / resetPasskey (unit)", () => {
		it("resetMfa throws NotFoundError when user not found", async () => {
			mockUserFindFirst.mockResolvedValueOnce(null);
			mockTeacherFindUnique.mockResolvedValueOnce(null);
			mockStudentFindUnique.mockResolvedValueOnce(null);
			await expect(UserService.resetMfa("ghost", "admin")).rejects.toThrow();
		});

		it("resetPasskey throws NotFoundError when user not found", async () => {
			mockUserFindFirst.mockResolvedValueOnce(null);
			mockTeacherFindUnique.mockResolvedValueOnce(null);
			mockStudentFindUnique.mockResolvedValueOnce(null);
			await expect(UserService.resetPasskey("ghost", "admin")).rejects.toThrow();
		});
	});
});
