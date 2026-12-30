/**
 * สคริปต์ล้าง AuditLog เก่าตามนโยบายระยะเวลาเก็บรักษา (PDPA & พ.ร.บ. คอมพิวเตอร์ฯ)
 *
 * ค่าเริ่มต้นเป็น dry-run เสมอ:
 *   bun run src/scripts/audit-log-retention.ts --days 730
 *   bun run src/scripts/audit-log-retention.ts --days 730 --export ./archive.json --confirm
 */
import fs from "fs/promises";
import { prisma } from "@/libs/prisma";

const MIN_RETENTION_DAYS = 90;
const DEFAULT_RETENTION_DAYS = 730;
const DAY_MS = 24 * 60 * 60 * 1000;

const parseArgValue = (args: string[], flag: string): string | undefined => {
  const index = args.indexOf(flag);
  if (index === -1) return undefined;
  return args[index + 1];
};

const run = async (): Promise<void> => {
  const args = process.argv.slice(2);
  const confirm = args.includes("--confirm");
  const rawDays = parseArgValue(args, "--days");
  const exportPath = parseArgValue(args, "--export");
  const days = rawDays ? Number(rawDays) : DEFAULT_RETENTION_DAYS;

  if (!Number.isFinite(days) || !Number.isInteger(days) || days < MIN_RETENTION_DAYS) {
    throw new Error(`--days must be an integer >= ${MIN_RETENTION_DAYS} (legal minimum retention period)`);
  }

  const cutoff = new Date(Date.now() - days * DAY_MS);
  const [expiredCount, graduatedStudentCount] = await Promise.all([
    prisma.auditLog.count({ where: { createdAt: { lt: cutoff } } }),
    prisma.student.count({
      where: {
        isGraduation: true,
        graduationDate: { lt: cutoff },
      },
    }),
  ]);

  console.log(
    JSON.stringify(
      {
        mode: confirm ? "EXECUTE" : "DRY_RUN",
        retentionDays: days,
        cutoffIso: cutoff.toISOString(),
        expiredAuditLogs: expiredCount,
        graduatedStudentsPastCutoff: graduatedStudentCount,
      },
      null,
      2,
    ),
  );

  if (!confirm || expiredCount === 0) {
    await prisma.$disconnect();
    return;
  }

  if (exportPath) {
    const rows = await prisma.auditLog.findMany({
      where: { createdAt: { lt: cutoff } },
      orderBy: { createdAt: "asc" },
    });
    await fs.writeFile(exportPath, JSON.stringify({ exportedAt: new Date().toISOString(), cutoff, rows }, null, 2), "utf8");
    console.log(`Archived ${rows.length} audit logs to ${exportPath}`);
  }

  const deleted = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config('app.allow_audit_purge', 'true', true)`;
    const result = await tx.auditLog.deleteMany({ where: { createdAt: { lt: cutoff } } });
    await tx.auditLog.create({
      data: {
        action: "AUDIT_LOG_RETENTION_PURGE",
        model: "AuditLog",
        detail: `Purged ${result.count} audit logs older than ${days} days`,
        oldValue: String(result.count),
        newValue: "0",
        createdBy: "system:retention-script",
      },
    });
    return result.count;
  });

  console.log(`Purged ${deleted} expired audit logs.`);
  await prisma.$disconnect();
};

run().catch(async (error) => {
  console.error("[audit-log-retention] failed:", error);
  await prisma.$disconnect();
  process.exit(1);
});
