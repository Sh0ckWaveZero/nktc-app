import { prisma } from "@/libs/prisma";
import { NotFoundError } from "@/libs/errors";

const maskIdCard = (idCard?: string | null): string | null => {
	if (!idCard) return idCard ?? null;
	const digits = idCard.replace(/\D/g, "");
	if (digits.length === 13) return `x-xxxx-xxxxx-x-${digits.slice(-2)}`;
	return idCard.length > 2 ? `${"*".repeat(Math.min(idCard.length - 2, 10))}${idCard.slice(-2)}` : "**";
};

export abstract class AccountService {
	static async create(data: any) {
		return prisma.account.create({ data });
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
			return account;
		}
		return {
			...account,
			idCard: maskIdCard(account.idCard),
		};
	}

	static async update(id: string, data: any) {
		return prisma.account.update({
			where: { id },
			data,
		});
	}

	static async delete(id: string) {
		await prisma.account.delete({ where: { id } });
	}
}