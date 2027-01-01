import { BadRequestError, ConflictError, NotFoundError } from "@/libs/errors";
import { createLogger } from "@/infrastructure/logging";
import { invalidateAuthUserCache } from "@/middleware/auth";
import { deleteStorageObjectsBestEffort } from "@/libs/storage-cleanup";
import { decryptIdCard } from "@/libs/id-card";
import { prisma } from "@/libs/prisma";
import {
  CONSENT_PURPOSES,
  ESSENTIAL_COOKIES,
  PRIVACY_POLICY_VERSION,
  RETENTION_POLICIES,
  VALID_CONSENT_PURPOSES,
  type DsarStatus,
  type DsarType,
} from "./constants";

const log = createLogger();

interface ActorContext {
  userId: string;
  username: string;
  role: string;
  ipAddr?: string;
  userAgent?: string | null;
}

const writePrivacyAudit = async (
  action: string,
  actor: ActorContext,
  model: string,
  recordId: string | null,
  extra?: { detail?: string; oldValue?: string; newValue?: string },
): Promise<void> => {
  try {
    await prisma.auditLog.create({
      data: {
        action,
        model,
        recordId,
        detail: extra?.detail ?? null,
        oldValue: extra?.oldValue ?? null,
        newValue: extra?.newValue ?? null,
        ipAddr: actor.ipAddr ?? null,
        browser: actor.userAgent ?? null,
        createdBy: actor.username,
      },
    });
  } catch (error) {
    log.error("[privacy] failed to write audit log", { action, recordId, error });
  }
};

export abstract class PrivacyService {
  /** คืนข้อมูลนโยบายความเป็นส่วนตัวสาธารณะ (PDPA มาตรา 23) */
  static async getPolicy() {
    const setting = await prisma.systemSetting.findFirst({
      select: {
        collegeName: true,
        collegeAcronym: true,
        securityEmail: true,
        dpoName: true,
        dpoEmail: true,
        dpoPhone: true,
        primaryDataResidency: true,
      },
    });

    return {
      policyVersion: PRIVACY_POLICY_VERSION,
      controller: {
        name: setting?.collegeName ?? "สถานศึกษา",
        acronym: setting?.collegeAcronym ?? "NKTC",
        contactEmail: setting?.securityEmail ?? "",
        dataResidency: setting?.primaryDataResidency ?? "Thailand",
      },
      dpo: {
        name: setting?.dpoName ?? null,
        email: setting?.dpoEmail ?? setting?.securityEmail ?? "",
        phone: setting?.dpoPhone ?? null,
      },
      purposes: CONSENT_PURPOSES,
      retentionPolicies: RETENTION_POLICIES,
      cookies: ESSENTIAL_COOKIES,
    };
  }

  /** ดึงสถานะความยินยอมทั้งหมดของผู้ใช้ปัจจุบัน */
  static async getMyConsents(userId: string) {
    const records = await prisma.dataConsent.findMany({
      where: { userId },
      select: {
        purpose: true,
        policyVersion: true,
        granted: true,
        grantedByRole: true,
        guardianNote: true,
        updatedAt: true,
      },
    });
    const recordMap = new Map(records.map((record) => [record.purpose, record]));

    return {
      policyVersion: PRIVACY_POLICY_VERSION,
      items: CONSENT_PURPOSES.map((purpose) => {
        const stored = recordMap.get(purpose.key);
        return {
          ...purpose,
          granted: stored ? stored.granted : false,
          policyVersion: stored?.policyVersion ?? null,
          grantedByRole: stored?.grantedByRole ?? null,
          guardianNote: stored?.guardianNote ?? null,
          updatedAt: stored?.updatedAt ?? null,
        };
      }),
    };
  }

  /** บันทึกหรือถอนความยินยอมพร้อมเขียน AuditLog ย้อนหลัง (PDPA มาตรา 19) */
  static async updateConsent(
    actor: ActorContext,
    body: { purpose: string; granted: boolean; guardianNote?: string },
  ) {
    if (!VALID_CONSENT_PURPOSES.has(body.purpose)) {
      throw new BadRequestError("ไม่พบวัตถุประสงค์ความยินยอมที่ระบุ", "purpose");
    }

    const purposeMeta = CONSENT_PURPOSES.find((item) => item.key === body.purpose);
    if (purposeMeta?.required && !body.granted) {
      throw new BadRequestError("รายการนี้จำเป็นต่อภารกิจของสถานศึกษา ไม่สามารถถอนความยินยอมในส่วนนี้ได้", "granted");
    }

    const existing = await prisma.dataConsent.findUnique({
      where: {
        data_consent_user_purpose: { userId: actor.userId, purpose: body.purpose },
      },
      select: { id: true, granted: true, policyVersion: true },
    });

    const guardianNote = body.guardianNote?.trim() || null;
    const saved = await prisma.dataConsent.upsert({
      where: {
        data_consent_user_purpose: { userId: actor.userId, purpose: body.purpose },
      },
      create: {
        userId: actor.userId,
        purpose: body.purpose,
        policyVersion: PRIVACY_POLICY_VERSION,
        granted: body.granted,
        grantedByRole: actor.role,
        guardianNote,
        ipAddr: actor.ipAddr ?? null,
        userAgent: actor.userAgent ?? null,
      },
      update: {
        policyVersion: PRIVACY_POLICY_VERSION,
        granted: body.granted,
        grantedByRole: actor.role,
        guardianNote,
        ipAddr: actor.ipAddr ?? null,
        userAgent: actor.userAgent ?? null,
      },
      select: {
        id: true,
        purpose: true,
        policyVersion: true,
        granted: true,
        grantedByRole: true,
        guardianNote: true,
        updatedAt: true,
      },
    });

    await writePrivacyAudit("UPDATE_CONSENT", actor, "DataConsent", saved.id, {
      detail: `${body.granted ? "ยินยอม" : "ถอนความยินยอม"}: ${purposeMeta?.title ?? body.purpose}`,
      oldValue: existing ? JSON.stringify({ granted: existing.granted, policyVersion: existing.policyVersion }) : undefined,
      newValue: JSON.stringify({ granted: saved.granted, policyVersion: saved.policyVersion }),
    });

    return saved;
  }

  /** ส่งออกข้อมูลส่วนบุคคลของเจ้าของบัญชีเท่านั้น (PDPA มาตรา 30-31) */
  static async exportMyData(actor: ActorContext) {
    const user = await prisma.user.findUnique({
      where: { id: actor.userId },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        account: {
          select: {
            title: true,
            firstName: true,
            lastName: true,
            idCard: true,
            birthDate: true,
            bloodType: true,
            fatherName: true,
            fatherPhone: true,
            motherName: true,
            motherPhone: true,
            parentName: true,
            parentPhone: true,
            addressLine1: true,
            subdistrict: true,
            district: true,
            province: true,
            postcode: true,
            country: true,
            phone: true,
            updatedAt: true,
          },
        },
        student: {
          select: {
            id: true,
            studentId: true,
            studentStatus: true,
            isGraduation: true,
            graduationYear: true,
            graduationDate: true,
            classroom: { select: { name: true } },
            department: { select: { name: true } },
            program: { select: { name: true } },
            level: { select: { levelName: true } },
          },
        },
        teacher: {
          select: {
            id: true,
            teacherId: true,
            jobTitle: true,
            academicStanding: true,
            status: true,
            department: { select: { name: true } },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    const [consents, requests, goodnessRecords, badnessRecords] = await Promise.all([
      prisma.dataConsent.findMany({
        where: { userId: actor.userId },
        select: { purpose: true, policyVersion: true, granted: true, grantedByRole: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.dataSubjectRequest.findMany({
        where: { userId: actor.userId },
        select: { id: true, type: true, status: true, reason: true, adminNote: true, createdAt: true, handledAt: true },
        orderBy: { createdAt: "desc" },
      }),
      user.student
        ? prisma.goodnessIndividual.findMany({
            where: { studentKey: user.student.id },
            select: { academicYearId: true, goodnessScore: true, goodnessDetail: true, goodDate: true },
            orderBy: { createdAt: "desc" },
          })
        : Promise.resolve([]),
      user.student
        ? prisma.badnessIndividual.findMany({
            where: { studentKey: user.student.id },
            select: { academicYearId: true, badnessScore: true, badnessDetail: true, badDate: true },
            orderBy: { createdAt: "desc" },
          })
        : Promise.resolve([]),
    ]);

    await writePrivacyAudit("EXPORT_MY_DATA", actor, "User", actor.userId, {
      detail: `เจ้าของข้อมูลส่งออกสำเนาข้อมูลส่วนบุคคล (${actor.username})`,
    });

    return {
      exportedAt: new Date().toISOString(),
      policyVersion: PRIVACY_POLICY_VERSION,
      profile: user.account
        ? {
            ...user,
            account: {
              ...user.account,
              idCard: decryptIdCard(user.account.idCard),
            },
          }
        : user,
      behaviorRecords: {
        goodness: goodnessRecords,
        badness: badnessRecords,
      },
      consents,
      dataSubjectRequests: requests,
    };
  }

  /** รายการคำขอใช้สิทธิของตนเอง */
  static async listMyRequests(userId: string) {
    return prisma.dataSubjectRequest.findMany({
      where: { userId },
      select: {
        id: true,
        type: true,
        status: true,
        reason: true,
        adminNote: true,
        handledAt: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  /** ยื่นคำขอใช้สิทธิของเจ้าของข้อมูล (PDPA มาตรา 30-35) */
  static async createRequest(actor: ActorContext, body: { type: DsarType; reason?: string }) {
    const openDuplicate = await prisma.dataSubjectRequest.findFirst({
      where: {
        userId: actor.userId,
        type: body.type,
        status: { in: ["PENDING", "IN_PROGRESS"] },
      },
      select: { id: true },
    });

    if (openDuplicate) {
      throw new ConflictError("คุณมีคำขอประเภทนี้อยู่ระหว่างดำเนินการแล้ว", "type");
    }

    const created = await prisma.dataSubjectRequest.create({
      data: {
        userId: actor.userId,
        type: body.type,
        status: "PENDING",
        reason: body.reason?.trim() || null,
      },
      select: {
        id: true,
        type: true,
        status: true,
        reason: true,
        adminNote: true,
        handledAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    await writePrivacyAudit("CREATE_DSAR_REQUEST", actor, "DataSubjectRequest", created.id, {
      detail: `ยื่นคำขอใช้สิทธิประเภท ${body.type}`,
    });

    return created;
  }

  /** ผู้ดูแลระบบดูคำขอใช้สิทธิทั้งหมด */
  static async listAllRequests(filter: { status?: DsarStatus; skip?: number; take?: number }) {
    const where = filter.status ? { status: filter.status } : {};
    const skip = filter.skip ?? 0;
    const take = filter.take ?? 25;

    const [rows, total] = await Promise.all([
      prisma.dataSubjectRequest.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          type: true,
          status: true,
          reason: true,
          adminNote: true,
          handledBy: true,
          handledAt: true,
          createdAt: true,
          updatedAt: true,
          user: {
            select: {
              id: true,
              username: true,
              role: true,
              account: {
                select: { title: true, firstName: true, lastName: true },
              },
            },
          },
        },
      }),
      prisma.dataSubjectRequest.count({ where }),
    ]);

    return { rows, total };
  }

  /** ผู้ดูแลระบบอัปเดตสถานะคำขอใช้สิทธิ */
  static async updateRequestStatus(
    id: string,
    body: { status: DsarStatus; adminNote?: string },
    actor: ActorContext,
  ) {
    const existing = await prisma.dataSubjectRequest.findUnique({
      where: { id },
      select: { id: true, status: true, type: true },
    });

    if (!existing) {
      throw new NotFoundError("ไม่พบคำขอใช้สิทธิที่ระบุ");
    }

    const isDone = body.status === "COMPLETED" || body.status === "REJECTED";
    const updated = await prisma.dataSubjectRequest.update({
      where: { id },
      data: {
        status: body.status,
        adminNote: body.adminNote?.trim() || null,
        handledBy: actor.username,
        handledAt: isDone ? new Date() : null,
      },
      select: {
        id: true,
        type: true,
        status: true,
        reason: true,
        adminNote: true,
        handledBy: true,
        handledAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    await writePrivacyAudit("UPDATE_DSAR_REQUEST", actor, "DataSubjectRequest", id, {
      detail: `อัปเดตสถานะคำขอ ${existing.type} เป็น ${body.status}`,
      oldValue: JSON.stringify({ status: existing.status }),
      newValue: JSON.stringify({ status: updated.status }),
    });

    return updated;
  }

  /** ทำให้ข้อมูลส่วนบุคคลไม่สามารถระบุตัวตนได้ตามคำขอ ERASURE และลบไฟล์/redact ชื่อใน AuditLog */
  static async anonymizeUserForDsar(requestId: string, actor: ActorContext) {
    const request = await prisma.dataSubjectRequest.findUnique({
      where: { id: requestId },
      select: {
        id: true,
        type: true,
        status: true,
        userId: true,
        user: {
          select: {
            id: true,
            username: true,
            account: { select: { id: true, firstName: true, lastName: true, avatar: true } },
            student: { select: { id: true, studentId: true } },
          },
        },
      },
    });

    if (!request) {
      throw new NotFoundError("ไม่พบคำขอใช้สิทธิที่ระบุ");
    }
    if (request.type !== "ERASURE") {
      throw new BadRequestError("สามารถทำให้ข้อมูลไม่สามารถระบุตัวตนได้เฉพาะคำขอประเภท ERASURE เท่านั้น", "type");
    }
    if (request.status === "COMPLETED") {
      throw new ConflictError("คำขอนี้ดำเนินการเสร็จสิ้นแล้ว");
    }

    const targetUserId = request.userId;
    const studentKey = request.user.student?.id;
    const [goodnessImages, badnessImages, visitImages] = studentKey
      ? await Promise.all([
          prisma.goodnessIndividual.findMany({ where: { studentKey }, select: { image: true } }),
          prisma.badnessIndividual.findMany({ where: { studentKey }, select: { image: true } }),
          prisma.visitStudent.findMany({ where: { studentKey }, select: { images: true } }),
        ])
      : [[], [], []];

    const filesToDelete = [
      request.user.account?.avatar,
      ...goodnessImages.map((row) => row.image),
      ...badnessImages.map((row) => row.image),
      ...visitImages.flatMap((row) => row.images),
    ];

    const fullName = [request.user.account?.firstName, request.user.account?.lastName]
      .filter(Boolean)
      .join(" ")
      .trim();

    await prisma.$transaction(async (tx) => {
      if (request.user.account) {
        await tx.account.update({
          where: { id: request.user.account.id },
          data: {
            title: null,
            firstName: "ผู้ใช้ที่ถูกลบข้อมูล",
            lastName: "",
            idCard: null,
            birthDate: null,
            bloodType: null,
            fatherName: null,
            fatherPhone: null,
            motherName: null,
            motherPhone: null,
            parentName: null,
            parentPhone: null,
            addressLine1: null,
            subdistrict: null,
            district: null,
            province: null,
            postcode: null,
            country: null,
            phone: null,
            avatar: null,
            updatedBy: actor.username,
          },
        });
      }

      await tx.user.update({
        where: { id: targetUserId },
        data: {
          status: "inactive",
          email: null,
          refreshToken: null,
          accessToken: null,
          mustChangePassword: false,
          updatedBy: actor.username,
        },
      });

      await tx.authSession.deleteMany({ where: { userId: targetUserId } });
      await tx.authTwoFactor.deleteMany({ where: { userId: targetUserId } });
      await tx.authPasskey.deleteMany({ where: { userId: targetUserId } });
      await tx.dataConsent.deleteMany({ where: { userId: targetUserId } });

      if (fullName || request.user.student?.studentId) {
        await tx.$executeRaw`SELECT set_config('app.allow_audit_redact', 'true', true)`;
        if (fullName) {
          await tx.$executeRaw`
            UPDATE "audit_log"
            SET "detail" = replace("detail", ${fullName}, '[REDACTED-USER]')
            WHERE "detail" LIKE ${`%${fullName}%`}
          `;
        }
        if (request.user.student?.studentId) {
          await tx.$executeRaw`
            UPDATE "audit_log"
            SET "detail" = replace("detail", ${request.user.student.studentId}, '[REDACTED-ID]')
            WHERE "detail" LIKE ${`%${request.user.student.studentId}%`}
          `;
        }
      }

      await tx.dataSubjectRequest.update({
        where: { id: requestId },
        data: {
          status: "COMPLETED",
          adminNote: "ทำให้ข้อมูลส่วนบุคคลไม่สามารถระบุตัวตนได้ ลบไฟล์รูปภาพ และ redact ชื่อในประวัติเรียบร้อยแล้ว",
          handledBy: actor.username,
          handledAt: new Date(),
        },
      });
    });

    invalidateAuthUserCache(targetUserId);
    await deleteStorageObjectsBestEffort(filesToDelete);

    await writePrivacyAudit("DSAR_ANONYMIZE_USER", actor, "User", targetUserId, {
      detail: `ดำเนินการทำให้ข้อมูลไม่สามารถระบุตัวตนได้ตามคำขอ ${requestId}`,
    });

    return { anonymizedUserId: targetUserId, deletedFiles: filesToDelete.filter(Boolean).length };
  }
}
