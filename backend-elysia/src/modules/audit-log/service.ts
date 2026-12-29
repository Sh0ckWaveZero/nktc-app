import { prisma } from "@/libs/prisma";
import { getBangkokDayRange } from "@/libs/date";
import type { Prisma } from "../../../generated/client";

/** การเข้าสู่ระบบ ทั้งที่สำเร็จและไม่สำเร็จ */
const LOGIN_ACTIONS = ["Login", "LoginFailed"];

interface AuditLogFilter {
	type?: "login" | "other";
	date?: string;
	q?: string;
}

const actorSelect = {
	id: true,
	username: true,
	role: true,
	account: { select: { title: true, firstName: true, lastName: true } },
} as const;

const buildWhere = ({ type, date, q }: AuditLogFilter): Prisma.AuditLogWhereInput => {
	const where: Prisma.AuditLogWhereInput = {};
	if (type === "login") where.action = { in: LOGIN_ACTIONS };
	// action เป็น null ได้ และ SQL ไม่นับ null ใน NOT จึงต้องระบุเอง
	if (type === "other") where.OR = [{ action: null }, { action: { notIn: LOGIN_ACTIONS } }];
	const keyword = q?.trim();
	if (keyword) where.detail = { contains: keyword, mode: "insensitive" };
	if (date) {
		const { start, end } = getBangkokDayRange(date);
		where.createdAt = { gte: start, lte: end };
	}
	return where;
};

const findPage = async (where: Prisma.AuditLogWhereInput, skip: number, take: number) => {
	const [data, total] = await Promise.all([
		prisma.auditLog.findMany({ where, skip, take, orderBy: { createdAt: "desc" } }),
		prisma.auditLog.count({ where }),
	]);
	return { data, total };
};

/** ทุกคำต้องตรงกับชื่อ นามสกุล หรือชื่อผู้ใช้ จึงค้นด้วยชื่อเต็มได้ */
const matchActor = async (text: string): Promise<Prisma.AuditLogWhereInput> => {
	const titles = await prisma.account.findMany({ distinct: ["title"], select: { title: true } });
	const users = await prisma.user.findMany({
		where: {
			AND: text.split(/\s+/).map((word) => {
				// ชื่อที่แสดงมีคำนำหน้าติดกับชื่อ เช่น "นายสมชาย" แต่ในฐานข้อมูลเก็บแยกช่อง
				const withTitle = titles.flatMap(({ title }) =>
					title && word.startsWith(title) && word !== title
						? [{ title, firstName: { contains: word.slice(title.length), mode: "insensitive" as const } }]
						: [],
				);
				const contains = { contains: word, mode: "insensitive" as const };
				return {
					OR: [
						{ username: contains },
						{ account: { is: { OR: [{ title: contains }, { firstName: contains }, { lastName: contains }, ...withTitle] } } },
					],
				};
			}),
		},
		select: { id: true, username: true },
	});
	return {
		OR: [
			{ createdBy: { in: users.flatMap(({ id, username }) => [id, username]) } },
			// ผู้ใช้ที่ถูกลบไปแล้วเหลือแค่ชื่อผู้ใช้ในประวัติ
			{ createdBy: { contains: text, mode: "insensitive" } },
		],
	};
};

type Owner = { id: string; username: string };

// การเลื่อนชั้น จบการศึกษา และลบทั้งห้อง บันทึกผู้ทำเป็น id
const ownedBy = ({ id, username }: Owner) => ({ createdBy: { in: [username, id] } });

export abstract class AuditLogService {
	static async listByOwner(owner: Owner) {
		return prisma.auditLog.findMany({ where: ownedBy(owner), orderBy: { createdAt: "desc" } });
	}

	static async getByOwner(
		owner: Owner,
		skip = 0,
		take = 20,
		filter: AuditLogFilter = {},
	) {
		return findPage({ ...buildWhere(filter), ...ownedBy(owner) }, skip, take);
	}

	/** ประวัติของทุกคน พร้อมชื่อผู้ทำ */
	static async getAll(skip = 0, take = 20, { actor, ...filter }: AuditLogFilter & { actor?: string } = {}) {
		const where = buildWhere(filter);
		const actorText = actor?.trim();
		if (actorText) where.AND = [await matchActor(actorText)];

		const { data, total } = await findPage(where, skip, take);
		const keys = [...new Set(data.map(({ createdBy }) => createdBy).filter((key): key is string => Boolean(key)))];
		const users = await prisma.user.findMany({
			where: { OR: [{ username: { in: keys } }, { id: { in: keys } }] },
			select: actorSelect,
		});
		const actors = new Map(
			users.flatMap(({ id, username, role, account }) => {
				const name = `${account?.title ?? ""}${account?.firstName ?? ""} ${account?.lastName ?? ""}`.trim();
				const entry = { username, name: name || null, role };
				return [[id, entry], [username, entry]] as const;
			}),
		);
		return { data: data.map((row) => ({ ...row, actor: actors.get(row.createdBy ?? "") ?? null })), total };
	}
}
