import { beforeEach, describe, expect, it, mock } from "bun:test";

const mockSystemSettingFindFirst = mock();
const mockDataConsentFindMany = mock();
const mockDataConsentFindUnique = mock();
const mockDataConsentUpsert = mock();
const mockUserFindUnique = mock();
const mockDsrFindFirst = mock();
const mockDsrFindUnique = mock();
const mockDsrFindMany = mock();
const mockDsrCount = mock();
const mockDsrCreate = mock();
const mockDsrUpdate = mock();
const mockGoodnessFindMany = mock();
const mockBadnessFindMany = mock();
const mockAuditLogCreate = mock();

mock.module("@/libs/prisma", () => ({
  prisma: {
    systemSetting: { findFirst: mockSystemSettingFindFirst },
    dataConsent: {
      findMany: mockDataConsentFindMany,
      findUnique: mockDataConsentFindUnique,
      upsert: mockDataConsentUpsert,
    },
    dataSubjectRequest: {
      findFirst: mockDsrFindFirst,
      findUnique: mockDsrFindUnique,
      findMany: mockDsrFindMany,
      count: mockDsrCount,
      create: mockDsrCreate,
      update: mockDsrUpdate,
    },
    user: { findUnique: mockUserFindUnique },
    goodnessIndividual: { findMany: mockGoodnessFindMany },
    badnessIndividual: { findMany: mockBadnessFindMany },
    auditLog: { create: mockAuditLogCreate },
  },
}));

mock.module("@/infrastructure/logging", () => ({
  logger: { info: mock(), warn: mock(), error: mock(), debug: mock() },
  createLogger: () => ({ info: mock(), warn: mock(), error: mock(), debug: mock() }),
}));

const { PrivacyService } = await import("@/modules/privacy/service");
const { BadRequestError, ConflictError } = await import("@/libs/errors");

const actor = {
  userId: "user-1",
  username: "67001",
  role: "Student",
  ipAddr: "127.0.0.1",
  userAgent: "vitest",
};

describe("PrivacyService", () => {
  beforeEach(() => {
    for (const fn of [
      mockSystemSettingFindFirst,
      mockDataConsentFindMany,
      mockDataConsentFindUnique,
      mockDataConsentUpsert,
      mockUserFindUnique,
      mockDsrFindFirst,
      mockDsrFindUnique,
      mockDsrFindMany,
      mockDsrCount,
      mockDsrCreate,
      mockDsrUpdate,
      mockGoodnessFindMany,
      mockBadnessFindMany,
      mockAuditLogCreate,
    ]) {
      fn.mockReset();
    }
    mockAuditLogCreate.mockResolvedValue({ id: "audit-1" });
  });

  it("returns public policy with controller metadata, purposes, retention, and essential cookies", async () => {
    mockSystemSettingFindFirst.mockResolvedValue({
      collegeName: "วิทยาลัยเทคนิคทดสอบ",
      collegeAcronym: "NKTC",
      securityEmail: "privacy@example.com",
      primaryDataResidency: "Thailand",
    });

    const policy = await PrivacyService.getPolicy();
    expect(policy.controller.contactEmail).toBe("privacy@example.com");
    expect(policy.purposes.length).toBeGreaterThan(0);
    expect(policy.retentionPolicies.length).toBeGreaterThan(0);
    expect(policy.cookies.length).toBeGreaterThan(0);
  });

  it("blocks withdrawing consent for required essential education purpose", async () => {
    await expect(
      PrivacyService.updateConsent(actor, { purpose: "essential_education", granted: false }),
    ).rejects.toBeInstanceOf(BadRequestError);
    expect(mockDataConsentUpsert).not.toHaveBeenCalled();
  });

  it("saves optional consent and writes UPDATE_CONSENT audit log", async () => {
    mockDataConsentFindUnique.mockResolvedValue(null);
    mockDataConsentUpsert.mockResolvedValue({
      id: "consent-1",
      purpose: "sensitive_sdq",
      policyVersion: "2026-12-30",
      granted: true,
      grantedByRole: "Student",
      guardianNote: null,
      updatedAt: new Date(),
    });

    const saved = await PrivacyService.updateConsent(actor, { purpose: "sensitive_sdq", granted: true });
    expect(saved.granted).toBe(true);
    expect(mockAuditLogCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: "UPDATE_CONSENT",
          model: "DataConsent",
          recordId: "consent-1",
          createdBy: "67001",
        }),
      }),
    );
  });

  it("exports own personal data without secrets and writes EXPORT_MY_DATA audit log", async () => {
    mockUserFindUnique.mockResolvedValue({
      id: "user-1",
      username: "67001",
      role: "Student",
      account: { firstName: "สมชาย", lastName: "ใจดี" },
      student: { id: "s-1", studentId: "67001" },
      teacher: null,
    });
    mockDataConsentFindMany.mockResolvedValue([]);
    mockDsrFindMany.mockResolvedValue([]);
    mockGoodnessFindMany.mockResolvedValue([]);
    mockBadnessFindMany.mockResolvedValue([]);

    const exported = await PrivacyService.exportMyData(actor);
    expect(exported.profile).not.toHaveProperty("password");
    expect(exported.profile).not.toHaveProperty("refreshToken");
    expect(mockAuditLogCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: "EXPORT_MY_DATA",
          recordId: "user-1",
        }),
      }),
    );
  });

  it("rejects duplicate open DSAR requests of the same type", async () => {
    mockDsrFindFirst.mockResolvedValue({ id: "req-open" });
    await expect(PrivacyService.createRequest(actor, { type: "ERASURE" })).rejects.toBeInstanceOf(ConflictError);
    expect(mockDsrCreate).not.toHaveBeenCalled();
  });

  it("updates DSAR status and stamps handler metadata", async () => {
    mockDsrFindUnique.mockResolvedValue({ id: "req-1", status: "PENDING", type: "ACCESS" });
    mockDsrUpdate.mockResolvedValue({
      id: "req-1",
      type: "ACCESS",
      status: "COMPLETED",
      adminNote: "ส่งข้อมูลเรียบร้อย",
      handledBy: "admin",
      handledAt: new Date(),
    });

    const updated = await PrivacyService.updateRequestStatus(
      "req-1",
      { status: "COMPLETED", adminNote: "ส่งข้อมูลเรียบร้อย" },
      { ...actor, userId: "admin-1", username: "admin", role: "Admin" },
    );

    expect(updated.status).toBe("COMPLETED");
    expect(mockAuditLogCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: "UPDATE_DSAR_REQUEST",
          recordId: "req-1",
        }),
      }),
    );
  });
});
