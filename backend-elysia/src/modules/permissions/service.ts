import { prisma } from "@/libs/prisma";
import { BadRequestError } from "@/libs/errors";
import {
	DEFAULT_PERMISSIONS,
	PERMISSIONS,
	ROLES,
	isAvailable,
	type Permission,
	type Permissions,
	type RoleName,
} from "./registry";

const LABELS: Record<RoleName, string> = {
	Admin: "ผู้ดูแลระบบ",
	Executive: "ผู้บริหาร",
	Teacher: "ครู",
	Student: "นักเรียน",
	Parent: "ผู้ปกครอง",
};

const isRole = (role: string): role is RoleName => (ROLES as readonly string[]).includes(role);

/** ค่าที่เก็บไว้ทับค่าเริ่มต้น สิทธิ์ที่ไม่รู้จักหรือให้บทบาทนั้นไม่ได้ถูกตัดทิ้ง */
const resolve = (role: RoleName, stored: unknown): Permissions => {
	const values = (stored ?? {}) as Record<string, unknown>;
	return Object.fromEntries(
		PERMISSIONS.map((key) => [
			key,
			isAvailable(role, key) && (typeof values[key] === "boolean" ? values[key] : DEFAULT_PERMISSIONS[role][key]),
		]),
	) as Permissions;
};

export abstract class PermissionService {
	/** อ่านจากฐานข้อมูลทุกครั้ง การปิดสิทธิ์จึงมีผลทันทีทุก process บทบาทที่ไม่รู้จักไม่มีสิทธิ์ใดเลย */
	static async getFor(role: string): Promise<Partial<Permissions>> {
		if (!isRole(role)) return {};
		const row = await prisma.rolePermisssion.findUnique({ where: { name: role }, select: { permissions: true } });
		return resolve(role, row?.permissions);
	}

	static async getAll(): Promise<Record<RoleName, Permissions>> {
		const rows = await prisma.rolePermisssion.findMany({
			where: { name: { in: [...ROLES] } },
			select: { name: true, permissions: true },
		});
		return Object.fromEntries(
			ROLES.map((role) => [role, resolve(role, rows.find(({ name }) => name === role)?.permissions)]),
		) as Record<RoleName, Permissions>;
	}

	static async may(role: string, permission: Permission): Promise<boolean> {
		return Boolean((await this.getFor(role))[permission]);
	}

	static async getRoleCounts(): Promise<Record<RoleName, number>> {
		const grouped = await prisma.user.groupBy({
			by: ["role"],
			_count: { _all: true },
		});
		const counts = Object.fromEntries(ROLES.map((role) => [role, 0])) as Record<RoleName, number>;
		for (const row of grouped) {
			if (isRole(row.role)) {
				counts[row.role] = row._count._all;
			}
		}
		return counts;
	}

	static async update(changes: Record<string, Record<string, boolean>>, updatedBy: string) {
		for (const [role, permissions] of Object.entries(changes)) {
			if (!isRole(role)) throw new BadRequestError("Unknown role", "roles");
			const refused = Object.entries(permissions).some(
				([key, allowed]) =>
					!PERMISSIONS.includes(key as Permission) || (allowed && !isAvailable(role, key as Permission)),
			);
			if (refused) throw new BadRequestError("Unknown permission", "roles");
		}
		const current = await this.getAll();
		await prisma.$transaction(
			Object.entries(changes).map(([name, permissions]) => {
				const role = name as RoleName;
				const next = { ...current[role], ...permissions };
				return prisma.rolePermisssion.upsert({
					where: { name: role },
					create: { name: role, label: LABELS[role], permissions: next, createdBy: updatedBy, updatedBy },
					update: { permissions: next, updatedBy },
				});
			}),
		);
		return this.getAll();
	}
}
