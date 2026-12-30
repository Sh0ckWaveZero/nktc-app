import { beforeEach, describe, expect, it, mock } from "bun:test";

const mockGoodnessCount = mock();
const mockGoodnessDeleteMany = mock();
const mockBadnessCount = mock();
const mockBadnessDeleteMany = mock();
const mockAuditLogCreate = mock();
// Batch transaction: Prisma runs every operation received in the array
const mockTransaction = mock(async (operations: unknown[]) => Promise.all(operations));

mock.module("@/libs/prisma", () => ({
  prisma: {
    goodnessIndividual: {
      count: mockGoodnessCount,
      deleteMany: mockGoodnessDeleteMany,
    },
    badnessIndividual: {
      count: mockBadnessCount,
      deleteMany: mockBadnessDeleteMany,
    },
    auditLog: {
      create: mockAuditLogCreate,
    },
    $transaction: mockTransaction,
  },
}));

const { GoodnessService } = await import("@/modules/goodness-individual/service");
const { BadnessService } = await import("@/modules/badness-individual/service");

/** ผลลัพธ์ของ operation ทั้งหมดที่ส่งเข้า $transaction ใน call ล่าสุด */
async function settledTransactionOperations(): Promise<unknown[]> {
  const operations = mockTransaction.mock.calls.at(-1)?.[0] as unknown[];
  return Promise.all(operations);
}

describe("GoodnessService.resetAllRecords", () => {
  beforeEach(() => {
    mockGoodnessCount.mockReset();
    mockGoodnessDeleteMany.mockReset();
    mockAuditLogCreate.mockReset();
    mockTransaction.mockClear();
  });

  it("deletes all goodness records and creates an audit log entry in one transaction", async () => {
    mockGoodnessCount.mockResolvedValueOnce(8);
    mockGoodnessDeleteMany.mockResolvedValueOnce("goodness-delete");
    mockAuditLogCreate.mockResolvedValueOnce("goodness-audit");

    const result = await GoodnessService.resetAllRecords("admin", { ipAddr: "127.0.0.1", browser: "bun-test" });

    expect(mockGoodnessCount).toHaveBeenCalledTimes(1);
    expect(mockGoodnessDeleteMany).toHaveBeenCalledWith({});
    expect(mockAuditLogCreate).toHaveBeenCalledWith({
      data: {
        action: "RESET_ALL_GOODNESS_RECORDS",
        model: "GoodnessIndividual",
        detail: "Reset all goodness summary records (8 records)",
        oldValue: "8",
        newValue: "0",
        ipAddr: "127.0.0.1",
        browser: "bun-test",
        createdBy: "admin",
      },
    });
    expect(mockTransaction).toHaveBeenCalledTimes(1);
    expect(await settledTransactionOperations()).toEqual(["goodness-delete", "goodness-audit"]);
    expect(result).toEqual({ deleted: 8 });
  });
});

describe("BadnessService.resetAllRecords", () => {
  beforeEach(() => {
    mockBadnessCount.mockReset();
    mockBadnessDeleteMany.mockReset();
    mockAuditLogCreate.mockReset();
    mockTransaction.mockClear();
  });

  it("deletes all badness records and creates an audit log entry in one transaction", async () => {
    mockBadnessCount.mockResolvedValueOnce(5);
    mockBadnessDeleteMany.mockResolvedValueOnce("badness-delete");
    mockAuditLogCreate.mockResolvedValueOnce("badness-audit");

    const result = await BadnessService.resetAllRecords("admin");

    expect(mockBadnessCount).toHaveBeenCalledTimes(1);
    expect(mockBadnessDeleteMany).toHaveBeenCalledWith({});
    expect(mockAuditLogCreate).toHaveBeenCalledWith({
      data: {
        action: "RESET_ALL_BADNESS_RECORDS",
        model: "BadnessIndividual",
        detail: "Reset all badness summary records (5 records)",
        oldValue: "5",
        newValue: "0",
        ipAddr: null,
        browser: null,
        createdBy: "admin",
      },
    });
    expect(mockTransaction).toHaveBeenCalledTimes(1);
    expect(await settledTransactionOperations()).toEqual(["badness-delete", "badness-audit"]);
    expect(result).toEqual({ deleted: 5 });
  });
});
