import { prisma } from "@/libs/prisma";
import { NotFoundError, BadRequestError, ConflictError } from "@/libs/errors";
import { invalidateAuthUserCache } from "@/middleware/auth";

type UserRoleName = "Admin" | "Teacher" | "Student" | "Parent" | "User";
type UserStatusFilter = "active" | "inactive";
type UserSecurityFilter = "mfa" | "no_mfa" | "passkey";

const USER_DIRECTORY_SELECT = {
	id: true,
	username: true,
	email: true,
	role: true,
	status: true,
	account: { select: { title: true, firstName: true, lastName: true } },
	authUser: { select: { twoFactorEnabled: true, _count: { select: { passkeys: true } } } },
} as const;

const normalizeOptionalText = (value?: string | null): string | null | undefined => {
	if (value === undefined) return undefined;
	if (value === null) return null;
	const trimmed = value.trim();
	return trimmed.length > 0 ? trimmed : null;
};

interface SecurityStatus {
	twoFactorEnabled: boolean;
	twoFactorCount: number;
	passkeyCount: number;
	activeSessionCount: number;
}

export abstract class UserService {
	/**
	 * Resolve legacy user by id, username, teacher.id หรือ student.id (คืนเฉพาะฟิลด์จำเป็น)
	 * AuthUser.id จะเท่ากับ User.id เสมอ (provision แบบ 1:1)
	 * รองรับการเรียกจากหน้า user view ที่ส่ง teacher.id หรือ student.id มา
	 */
	private static async resolveUserIdentity(identifier: string) {
		const direct = await prisma.user.findFirst({
			where: { OR: [{ id: identifier }, { username: identifier }] },
			select: { id: true, username: true },
		});
		if (direct) return direct;

		// Fallback: ค้นผ่าน teacher หรือ student relation (เหมือน updatePasswordByAdmin)
		const teacher = await prisma.teacher.findUnique({
			where: { id: identifier },
			select: { user: { select: { id: true, username: true } } },
		});
		if (teacher?.user) return teacher.user;

		const student = await prisma.student.findUnique({
			where: { id: identifier },
			select: { user: { select: { id: true, username: true } } },
		});
		if (student?.user) return student.user;

		throw new NotFoundError("User not found");
	}
	/** ค้นหาบัญชีทุกบทบาท รวมถึงผู้ใช้ที่ไม่มีทะเบียนบุคลากร พร้อมตัวกรองสถานะและความปลอดภัย */
	static async listUsers(
		query: string,
		skip: number,
		take: number,
		filters?: {
			role?: UserRoleName;
			status?: UserStatusFilter;
			security?: UserSecurityFilter;
		},
	) {
		const terms = query.trim().split(/\s+/).filter(Boolean);
		const andClauses: Record<string, unknown>[] = terms.map((term) => {
			const contains = { contains: term, mode: "insensitive" as const };
			return {
				OR: [
					{ username: contains },
					{ account: { firstName: contains } },
					{ account: { lastName: contains } },
				],
			};
		});

		if (filters?.status === "active") {
			andClauses.push({
				OR: [
					{ status: null },
					{ status: { equals: "active", mode: "insensitive" as const } },
				],
			});
		} else if (filters?.status === "inactive") {
			andClauses.push({
				status: { equals: "inactive", mode: "insensitive" as const },
			});
		}

		if (filters?.security === "mfa") {
			andClauses.push({ authUser: { is: { twoFactorEnabled: true } } });
		} else if (filters?.security === "no_mfa") {
			andClauses.push({
				OR: [
					{ authUser: { is: null } },
					{ authUser: { is: { twoFactorEnabled: false } } },
					{ authUser: { is: { twoFactorEnabled: null } } },
				],
			});
		} else if (filters?.security === "passkey") {
			andClauses.push({ authUser: { is: { passkeys: { some: {} } } } });
		}

		const where = {
			role: filters?.role,
			AND: andClauses,
		};
		const [rows, total] = await Promise.all([
			prisma.user.findMany({
				where, skip, take, orderBy: { username: "asc" },
				select: USER_DIRECTORY_SELECT,
			}),
			prisma.user.count({ where }),
		]);
		return { rows, total };
	}

	/** สร้างบัญชีผู้ใช้งานใหม่พร้อม AuthUser และ credential สำหรับ Better Auth */
	static async createUser(
		data: {
			username: string;
			password: string;
			role: UserRoleName;
			email?: string | null;
			title?: string | null;
			firstName?: string | null;
			lastName?: string | null;
		},
		adminUsername: string,
	) {
		const username = data.username.trim();
		if (!username) {
			throw new BadRequestError("กรุณากรอกชื่อผู้ใช้งาน", "username");
		}
		if (data.password.length < 8) {
			throw new BadRequestError("รหัสผ่านต้องมีความยาวอย่างน้อย 8 ตัวอักษร", "password");
		}

		const email = normalizeOptionalText(data.email) ?? null;
		const title = normalizeOptionalText(data.title) ?? null;
		const firstName = normalizeOptionalText(data.firstName) ?? null;
		const lastName = normalizeOptionalText(data.lastName) ?? null;

		const existingUsername = await prisma.user.findUnique({ where: { username }, select: { id: true } });
		if (existingUsername) {
			throw new ConflictError("ชื่อผู้ใช้งานนี้ถูกใช้งานแล้ว", "username");
		}
		if (email) {
			const existingEmail = await prisma.user.findUnique({ where: { email }, select: { id: true } });
			if (existingEmail) {
				throw new ConflictError("อีเมลนี้ถูกใช้งานแล้ว", "email");
			}
		}

		const hashedPassword = await Bun.password.hash(data.password);
		const displayName = [firstName, lastName].filter(Boolean).join(" ") || username;

		const created = await prisma.$transaction(async (tx) => {
			const user = await tx.user.create({
				data: {
					username,
					password: hashedPassword,
					email,
					role: data.role,
					status: "active",
					createdBy: adminUsername,
					updatedBy: adminUsername,
				},
				select: { id: true, username: true },
			});
			if (title || firstName || lastName) {
				await tx.account.create({
					data: {
						userId: user.id,
						title,
						firstName,
						lastName,
						createdBy: adminUsername,
						updatedBy: adminUsername,
					},
				});
			}
			const authEmail = email ?? `${username.toLowerCase()}@local.invalid`;
			await tx.authUser.create({
				data: {
					id: user.id,
					legacyUserId: user.id,
					name: displayName,
					email: authEmail,
					emailVerified: Boolean(email),
					username,
					displayUsername: username,
				},
			});
			await tx.authAccount.create({
				data: {
					id: crypto.randomUUID(),
					accountId: user.id,
					providerId: "credential",
					userId: user.id,
					password: hashedPassword,
				},
			});
			return tx.user.findUniqueOrThrow({ where: { id: user.id }, select: USER_DIRECTORY_SELECT });
		});

		await this.writeSecurityAudit(
			"CreateUser",
			created.id,
			created.username,
			adminUsername,
			`Admin ${adminUsername} created user ${created.username} (${created.role})`,
		);
		return created;
	}

	/** แก้ไขบทบาท ชื่อ อีเมล หรือระงับ/เปิดใช้งานบัญชีผู้ใช้งาน */
	static async updateUser(
		identifier: string,
		data: {
			role?: UserRoleName;
			status?: "active" | "inactive";
			email?: string | null;
			title?: string | null;
			firstName?: string | null;
			lastName?: string | null;
		},
		actor: { id: string; username: string },
	) {
		const { id, username } = await this.resolveUserIdentity(identifier);
		if (id === actor.id && data.status === "inactive") {
			throw new BadRequestError("ไม่สามารถระงับบัญชีของตัวเองได้", "status");
		}
		if (id === actor.id && data.role && data.role !== "Admin") {
			throw new BadRequestError("ไม่สามารถลดสิทธิ์ผู้ดูแลระบบของตัวเองได้", "role");
		}

		const email = normalizeOptionalText(data.email);
		if (email) {
			const existingEmail = await prisma.user.findFirst({
				where: { email, NOT: { id } },
				select: { id: true },
			});
			if (existingEmail) {
				throw new ConflictError("อีเมลนี้ถูกใช้งานแล้ว", "email");
			}
		}

		const hasAccountPatch = data.title !== undefined || data.firstName !== undefined || data.lastName !== undefined;
		const title = normalizeOptionalText(data.title);
		const firstName = normalizeOptionalText(data.firstName);
		const lastName = normalizeOptionalText(data.lastName);

		const updated = await prisma.$transaction(async (tx) => {
			await tx.user.update({
				where: { id },
				data: {
					...(data.role !== undefined ? { role: data.role } : {}),
					...(data.status !== undefined ? { status: data.status } : {}),
					...(email !== undefined ? { email } : {}),
					...(data.status === "inactive" ? { refreshToken: null } : {}),
					updatedBy: actor.username,
				},
			});

			let accountAfter: { firstName: string | null; lastName: string | null } | null = null;
			if (hasAccountPatch) {
				const existingAccount = await tx.account.findUnique({ where: { userId: id }, select: { id: true } });
				if (existingAccount) {
					accountAfter = await tx.account.update({
						where: { id: existingAccount.id },
						data: {
							...(title !== undefined ? { title } : {}),
							...(firstName !== undefined ? { firstName } : {}),
							...(lastName !== undefined ? { lastName } : {}),
							updatedBy: actor.username,
						},
						select: { firstName: true, lastName: true },
					});
				} else {
					accountAfter = await tx.account.create({
						data: {
							userId: id,
							title: title ?? null,
							firstName: firstName ?? null,
							lastName: lastName ?? null,
							createdBy: actor.username,
							updatedBy: actor.username,
						},
						select: { firstName: true, lastName: true },
					});
				}
			}

			const existingAuthUser = await tx.authUser.findUnique({ where: { id }, select: { id: true } });
			if (existingAuthUser && (hasAccountPatch || email !== undefined)) {
				const displayName = hasAccountPatch
					? [accountAfter?.firstName, accountAfter?.lastName].filter(Boolean).join(" ") || username
					: undefined;
				await tx.authUser.update({
					where: { id },
					data: {
						...(displayName !== undefined ? { name: displayName } : {}),
						...(email !== undefined
							? {
									email: email ?? `${username.toLowerCase()}@local.invalid`,
									emailVerified: Boolean(email),
								}
							: {}),
					},
				});
			}

			if (data.status === "inactive") {
				await tx.authSession.deleteMany({ where: { userId: id } });
			}

			return tx.user.findUniqueOrThrow({ where: { id }, select: USER_DIRECTORY_SELECT });
		});

		invalidateAuthUserCache(id);
		await this.writeSecurityAudit(
			data.status === "inactive" ? "SuspendUser" : "UpdateUser",
			id,
			username,
			actor.username,
			`Admin ${actor.username} updated user ${username}`,
		);
		return updated;
	}

	static async getUserById(userId: string) {
		const userData = await prisma.user.findUnique({
			where: { id: userId },
			include: {
				account: true,
				teacher: { include: { department: true } },
				student: { include: { classroom: true } },
			},
		});

		if (!userData) {
			throw new NotFoundError("User not found");
		}

		const { password: _, refreshToken: __, ...rest } = userData;
		return rest;
	}

	static async getUserByIdentifier(identifier: string) {
		// resolve id/username/teacher.id/student.id -> user.id ก่อน แล้วค่อย fetch full
		const { id } = await this.resolveUserIdentity(identifier);
		const userData = await prisma.user.findUnique({
			where: { id },
			include: {
				account: true,
				student: { include: { classroom: true } },
				teacher: { include: { department: true } },
			},
		});

		if (!userData) {
			throw new NotFoundError("User not found");
		}

		const { password: _, refreshToken: __, ...rest } = userData;
		return rest;
	}

	static async updatePassword(
		userId: string,
		data: { currentPassword: string; newPassword: string; confirmPassword?: string },
	) {
		if (data.newPassword.length < 8) {
			throw new BadRequestError("รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 8 ตัวอักษร", "newPassword");
		}
		if (data.confirmPassword !== undefined && data.confirmPassword !== data.newPassword) {
			throw new BadRequestError("รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน", "confirmPassword");
		}

		const userData = await prisma.user.findUnique({
			where: { id: userId },
		});

		if (!userData) {
			throw new NotFoundError("User not found");
		}

		const isMatch = await Bun.password.verify(data.currentPassword, userData.password);
		if (!isMatch) {
			throw new BadRequestError("Current password is incorrect", "currentPassword");
		}

		const hashed = await Bun.password.hash(data.newPassword);
		await prisma.$transaction(async (tx) => {
			await tx.user.update({
				where: { id: userData.id },
				data: { password: hashed, refreshToken: null },
			});
			const credentialAccount = await tx.authAccount.findFirst({
				where: { userId: userData.id, providerId: "credential" },
				select: { id: true },
			});
			if (credentialAccount) {
				await tx.authAccount.update({
					where: { id: credentialAccount.id },
					data: { password: hashed },
				});
			}
			await tx.authSession.deleteMany({
				where: { userId: userData.id },
			});
		});
		invalidateAuthUserCache(userData.id);
	}

	static async updatePasswordByAdmin(
		userId: string,
		newPassword: string,
		adminUsername = "system",
		confirmPassword?: string,
	): Promise<{ revokedSessions: number }> {
		if (newPassword.length < 8) {
			throw new BadRequestError("รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 8 ตัวอักษร", "newPassword");
		}
		if (confirmPassword !== undefined && confirmPassword !== newPassword) {
			throw new BadRequestError("รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน", "confirmPassword");
		}

		const { id, username } = await this.resolveUserIdentity(userId);
		const hashed = await Bun.password.hash(newPassword);

		const result = await prisma.$transaction(async (tx) => {
			await tx.user.update({
				where: { id },
				data: { password: hashed, refreshToken: null },
			});
			const credentialAccount = await tx.authAccount.findFirst({
				where: { userId: id, providerId: "credential" },
				select: { id: true },
			});
			if (credentialAccount) {
				await tx.authAccount.update({
					where: { id: credentialAccount.id },
					data: { password: hashed },
				});
			}
			const sessions = await tx.authSession.deleteMany({
				where: { userId: id },
			});
			return { revokedSessions: sessions.count };
		});

		invalidateAuthUserCache(id);
		await this.writeSecurityAudit(
			"ResetPassword",
			id,
			username,
			adminUsername,
			`Admin ${adminUsername} reset password for user ${username}`,
		);

		return result;
	}

	/**
	 * ดึงสถานะความปลอดภัยของ user (MFA, passkey, session)
	 * @param identifier id หรือ username ของ user
	 */
	static async getSecurityStatus(identifier: string): Promise<SecurityStatus> {
		const { id } = await this.resolveUserIdentity(identifier);

		const [authUser, twoFactorCount, passkeyCount, activeSessionCount] =
			await Promise.all([
				prisma.authUser.findUnique({
					where: { id },
					select: { twoFactorEnabled: true },
				}),
				prisma.authTwoFactor.count({ where: { userId: id } }),
				prisma.authPasskey.count({ where: { userId: id } }),
				prisma.authSession.count({ where: { userId: id } }),
			]);

		return {
			twoFactorEnabled: authUser?.twoFactorEnabled === true,
			twoFactorCount,
			passkeyCount,
			activeSessionCount,
		};
	}

	/**
	 * Admin reset MFA: ลบ TOTP secret + backup codes, ปิด twoFactorEnabled,
	 * และ revoke session ทั้งหมดเพื่อบังคับ login ใหม่
	 * @param identifier id หรือ username ของ user เป้าหมาย
	 * @param adminUsername username ของ admin ที่ทำรายการ (สำหรับ audit log)
	 */
	static async resetMfa(
		identifier: string,
		adminUsername: string,
	): Promise<{ twoFactorCount: number; revokedSessions: number }> {
		const { id, username } = await this.resolveUserIdentity(identifier);

		const result = await prisma.$transaction(async (tx) => {
			const deleted = await tx.authTwoFactor.deleteMany({
				where: { userId: id },
			});
			await tx.authUser.update({
				where: { id },
				data: { twoFactorEnabled: false },
			});
			const sessions = await tx.authSession.deleteMany({
				where: { userId: id },
			});
			return {
				twoFactorCount: deleted.count,
				revokedSessions: sessions.count,
			};
		});

		invalidateAuthUserCache(id);
		await this.writeSecurityAudit(
			"ResetMFA",
			id,
			username,
			adminUsername,
			`Admin ${adminUsername} reset MFA for user ${username}`,
		);

		return result;
	}

	/**
	 * Admin reset passkey: ลบ passkey ทั้งหมดของ user,
	 * และ revoke session ทั้งหมดเพื่อบังคับ login ใหม่
	 * @param identifier id หรือ username ของ user เป้าหมาย
	 * @param adminUsername username ของ admin ที่ทำรายการ (สำหรับ audit log)
	 */
	static async resetPasskey(
		identifier: string,
		adminUsername: string,
	): Promise<{ passkeyCount: number; revokedSessions: number }> {
		const { id, username } = await this.resolveUserIdentity(identifier);

		const result = await prisma.$transaction(async (tx) => {
			const deleted = await tx.authPasskey.deleteMany({
				where: { userId: id },
			});
			const sessions = await tx.authSession.deleteMany({
				where: { userId: id },
			});
			return {
				passkeyCount: deleted.count,
				revokedSessions: sessions.count,
			};
		});

		invalidateAuthUserCache(id);
		await this.writeSecurityAudit(
			"ResetPasskey",
			id,
			username,
			adminUsername,
			`Admin ${adminUsername} reset passkeys for user ${username}`,
		);

		return result;
	}

	/**
	 * เขียน audit log สำหรับการ reset ความปลอดภัย (best-effort ไม่โยนเมื่อ fail)
	 */
	private static async writeSecurityAudit(
		action: string,
		userId: string,
		username: string,
		adminUsername: string,
		detail: string,
	): Promise<void> {
		try {
			await prisma.auditLog.create({
				data: {
					action,
					model: "AuthUser",
					recordId: userId,
					detail,
					createdBy: adminUsername,
				},
			});
		} catch (error) {
			console.error(`[users] failed to write ${action} audit log`, {
				userId,
				username,
				adminUsername,
				error,
			});
		}
	}
}
