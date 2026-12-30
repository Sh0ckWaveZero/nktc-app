import { prisma } from "@/libs/prisma";
import { UserService } from "@/modules/users/service";

type RecoveryAction = "reset-mfa" | "reset-password";

const parseArg = (args: string[], flag: string): string | undefined => {
	const index = args.indexOf(flag);
	if (index === -1 || index + 1 >= args.length) return undefined;
	return args[index + 1]?.trim();
};

const printUsage = (): void => {
	console.error(
		[
			"Usage:",
			"  bun src/scripts/recover-admin.ts --username <username> --action reset-mfa --confirm",
			"  RECOVERY_PASSWORD='<new-password>' bun src/scripts/recover-admin.ts --username <username> --action reset-password --confirm",
			"",
			"Notes:",
			"  - Requires direct server access and --confirm flag.",
			"  - Always revokes active Better Auth sessions and records an AuditLog entry.",
		].join("\n"),
	);
};

/** สคริปต์กู้คืนบัญชีฉุกเฉินสำหรับผู้ดูแลเซิร์ฟเวอร์ (ใช้งานผ่าน CLI เท่านั้น) */
const main = async (): Promise<void> => {
	const args = process.argv.slice(2);
	const username = parseArg(args, "--username");
	const action = parseArg(args, "--action") as RecoveryAction | undefined;
	const hasConfirm = args.includes("--confirm");

	if (!username || !action || !["reset-mfa", "reset-password"].includes(action) || !hasConfirm) {
		printUsage();
		process.exitCode = 1;
		return;
	}

	if (action === "reset-mfa") {
		const result = await UserService.resetMfa(username, "cli-recovery");
		console.log(`MFA reset complete for "${username}".`, result);
		return;
	}

	const newPassword = process.env.RECOVERY_PASSWORD;
	if (!newPassword || newPassword.length < 8) {
		console.error("RECOVERY_PASSWORD environment variable is required and must be at least 8 characters.");
		process.exitCode = 1;
		return;
	}

	const result = await UserService.updatePasswordByAdmin(username, newPassword, "cli-recovery");
	console.log(`Password reset complete for "${username}".`, result);
};

try {
	await main();
} finally {
	await prisma.$disconnect();
}
