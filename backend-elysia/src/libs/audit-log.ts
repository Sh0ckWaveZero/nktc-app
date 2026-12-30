import { createLogger } from "@/infrastructure/logging";
import { prisma } from "@/libs/prisma";
import { extractIp } from "@/middleware/rate-limiter";

const log = createLogger();

export interface AuditClientMeta {
  ipAddr?: string | null;
  browser?: string | null;
}

export interface AuditLogInput extends AuditClientMeta {
  action: string;
  model: string;
  recordId?: string | null;
  fieldName?: string | null;
  oldValue?: string | null;
  newValue?: string | null;
  detail?: string | null;
  createdBy: string;
}

/** ดึง IP และ User-Agent จาก request headers เพื่อใช้ใน AuditLog */
export const extractAuditClient = (headers?: Record<string, string | undefined>): AuditClientMeta => ({
  ipAddr: headers ? extractIp(headers) : null,
  browser: headers?.["user-agent"] ?? null,
});

/** บันทึก AuditLog แบบ best-effort เพื่อไม่ให้งานหลักหรือการอ่านข้อมูลล้มตาม */
export const writeAuditLogBestEffort = async (input: AuditLogInput): Promise<void> => {
  try {
    await prisma.auditLog?.create?.({
      data: {
        action: input.action,
        model: input.model,
        recordId: input.recordId ?? null,
        fieldName: input.fieldName ?? null,
        oldValue: input.oldValue ?? null,
        newValue: input.newValue ?? null,
        detail: input.detail ?? null,
        ipAddr: input.ipAddr ?? null,
        browser: input.browser ?? null,
        createdBy: input.createdBy,
      },
    });
  } catch (error) {
    log.error("[audit-log] failed to write entry", {
      action: input.action,
      model: input.model,
      recordId: input.recordId ?? null,
      createdBy: input.createdBy,
      error,
    });
  }
};
