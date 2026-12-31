import "dotenv/config";

import { decryptField, encryptField, isEncryptedField } from "@/libs/field-crypto";
import { unscopedPrisma } from "@/libs/prisma";

const BATCH_SIZE = 100;

const parseArgs = (argv: string[]): { confirm: boolean } => {
	const confirm = argv.includes("--confirm");
	const unknown = argv.filter((arg) => arg !== "--confirm" && arg !== "--dry-run");
	if (unknown.length > 0) {
		throw new Error(`Unknown flag(s): ${unknown.join(", ")}. Use --dry-run (default) or --confirm.`);
	}
	return { confirm };
};

const run = async (): Promise<void> => {
	const { confirm } = parseArgs(process.argv.slice(2));
	if (!process.env.DATA_ENCRYPTION_KEY?.trim()) {
		throw new Error("DATA_ENCRYPTION_KEY is required before running encrypt-id-cards.ts");
	}
	// Fail fast on malformed key before reading or touching rows
	decryptField(encryptField("key-check"));

	const accounts = await unscopedPrisma.account.findMany({
		select: { id: true, idCard: true },
		orderBy: { id: "asc" },
	});

	let emptyCount = 0;
	let alreadyEncryptedCount = 0;
	const pending: Array<{ id: string; plaintext: string }> = [];

	for (const account of accounts) {
		if (!account.idCard) {
			emptyCount += 1;
		} else if (isEncryptedField(account.idCard)) {
			alreadyEncryptedCount += 1;
		} else {
			pending.push({ id: account.id, plaintext: account.idCard });
		}
	}

	console.log(
		JSON.stringify(
			{
				mode: confirm ? "confirm" : "dry-run",
				totalAccounts: accounts.length,
				empty: emptyCount,
				alreadyEncrypted: alreadyEncryptedCount,
				plaintextToEncrypt: pending.length,
			},
			null,
			2,
		),
	);

	if (!confirm || pending.length === 0) {
		if (!confirm && pending.length > 0) {
			console.log("Dry-run only. Re-run with --confirm after backing up DB and DATA_ENCRYPTION_KEY.");
		}
		return;
	}

	let encryptedCount = 0;
	for (let offset = 0; offset < pending.length; offset += BATCH_SIZE) {
		const batch = pending.slice(offset, offset + BATCH_SIZE);
		await unscopedPrisma.$transaction(async (tx) => {
			for (const item of batch) {
				const ciphertext = encryptField(item.plaintext);
				if (decryptField(ciphertext) !== item.plaintext) {
					throw new Error(`Round-trip verification failed for account id=${item.id}`);
				}
				await tx.account.update({
					where: { id: item.id },
					data: { idCard: ciphertext },
				});
			}
		});
		encryptedCount += batch.length;
	}

	console.log(JSON.stringify({ status: "completed", encryptedCount }, null, 2));
};

try {
	await run();
} catch (error) {
	console.error("encrypt-id-cards failed:", error instanceof Error ? error.message : String(error));
	process.exitCode = 1;
} finally {
	await unscopedPrisma.$disconnect();
}
