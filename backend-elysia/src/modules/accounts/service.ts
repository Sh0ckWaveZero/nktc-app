import { prisma } from "@/libs/prisma";
import { NotFoundError } from "@/libs/errors";
import { decryptIdCard, encryptIdCard, maskIdCard } from "@/libs/id-card";

export abstract class AccountService {
	static async create(data: any) {
		const payload =
			data && typeof data === "object" && "idCard" in data
				? { ...data, idCard: encryptIdCard(data.idCard) }
				: data;
		const created = await prisma.account.create({ data: payload });
		return { ...created, idCard: decryptIdCard(created.idCard) };
	}

	static async getAll() {
		const accounts = await prisma.account.findMany({
			include: { user: { select: { id: true, username: true, role: true } } },
		});
		return accounts.map((account) => ({
			...account,
			idCard: maskIdCard(account.idCard),
		}));
	}

	static async getById(id: string, requester?: { userId?: string; isAdmin?: boolean }) {
		const account = await prisma.account.findUnique({
			where: { id },
			include: { user: { select: { id: true, username: true, role: true } } },
		});
		if (!account) {
			throw new NotFoundError("Account not found");
		}
		if (requester?.isAdmin || (requester?.userId && account.userId === requester.userId)) {
			return { ...account, idCard: decryptIdCard(account.idCard) };
		}
		return {
			...account,
			idCard: maskIdCard(account.idCard),
		};
	}

	static async update(id: string, data: any) {
		const payload =
			data && typeof data === "object" && "idCard" in data
				? { ...data, idCard: encryptIdCard(data.idCard) }
				: data;
		const updated = await prisma.account.update({
			where: { id },
			data: payload,
		});
		return { ...updated, idCard: decryptIdCard(updated.idCard) };
	}

	static async delete(id: string) {
		await prisma.account.delete({ where: { id } });
	}
}