import { prisma } from "@/libs/prisma";
import { userMinimalSelect } from "@/libs/prisma/userSelectExclude";
import { persistInlineImage } from "@/libs/inline-image";
import type { Prisma } from "../../../generated/client";

const IMAGE_FOLDER = "goodness-individual";
const DEFAULT_SUMMARY_PAGE_SIZE = 10;

/** รายการความดีหนึ่งรายการในสรุปของนักเรียนแต่ละคน */
interface GoodnessSummaryRecord {
  id: string;
  goodnessDetail: string | null;
  goodnessScore: number | null;
  goodDate: Date | null;
  image: string | null;
}

/** นักเรียนหนึ่งแถวในอันดับคะแนนความดีรวม */
interface GoodnessSummaryRow {
  runningNumber: number;
  studentKey: string;
  studentCode: string;
  title: string;
  firstName: string;
  lastName: string;
  classroomName: string;
  goodnessScore: number;
  records: GoodnessSummaryRecord[];
}

interface GoodnessSummary {
  total: number;
  rows: GoodnessSummaryRow[];
}

/** หานักเรียนจากชื่อ ชื่อกับนามสกุล หรือรหัสนักเรียน */
async function findStudentsByFullName(searchTerm: string): Promise<{ id: string }[]> {
  const normalized = searchTerm.trim().replace(/\s+/g, " ");
  if (!normalized) return [];

  const contains = (value: string) => ({ contains: value, mode: "insensitive" as const });
  const [firstName, ...lastNameParts] = normalized.split(" ");
  // คำเดียวอาจเป็นชื่อหรือนามสกุล หลายคำคือชื่อแล้วตามด้วยนามสกุล
  const account: Prisma.AccountWhereInput =
    lastNameParts.length === 0
      ? { OR: [{ firstName: contains(normalized) }, { lastName: contains(normalized) }] }
      : { firstName: contains(firstName), lastName: contains(lastNameParts.join(" ")) };

  return prisma.student.findMany({
    where: { OR: [{ studentId: contains(normalized) }, { user: { account } }] },
    select: { id: true },
    take: 50,
  });
}

import type { AuditClientMeta } from "@/libs/audit-log";

export abstract class GoodnessService {
  static async getByStudent(
    studentId: string,
    skip: number = 0,
    take: number = 20,
  ) {
    // studentKey คือ id ของนักเรียน ส่วน studentId เก็บรหัสนักเรียน ผู้เรียกส่งมาได้ทั้งสองแบบ
    const where = { OR: [{ studentKey: studentId }, { studentId }] };
    const [data, total] = await Promise.all([
      prisma.goodnessIndividual.findMany({
        where,
        skip,
        take,
        orderBy: { goodDate: "desc" },
      }),
      prisma.goodnessIndividual.count({ where }),
    ]);
    return { data, total, skip, take };
  }

  static async create(data: any) {
    const { goodDate, studentId, studentKey, ...rest } = data;
    return prisma.goodnessIndividual.create({
      data: {
        ...rest,
        image: await persistInlineImage(rest.image, IMAGE_FOLDER),
        studentId,
        studentKey,
        goodDate: goodDate ? new Date(goodDate) : new Date(),
      },
    });
  }

  static async createMany(records: any[]) {
    const data = await Promise.all(
      records.map(async ({ goodDate, ...rest }: any) => ({
        ...rest,
        image: await persistInlineImage(rest.image, IMAGE_FOLDER),
        goodDate: goodDate ? new Date(goodDate) : new Date(),
      })),
    );
    return prisma.goodnessIndividual.createMany({ data });
  }

  static async search(params: {
    classroomId?: string;
    studentId?: string;
    fullName?: string;
    goodDate?: string;
    startDate?: string;
    endDate?: string;
    skip?: number;
    take?: number;
  }) {
    const {
      classroomId,
      studentId,
      fullName,
      goodDate,
      startDate,
      endDate,
      skip = 0,
      take = 50,
    } = params;

    // Build where clause
    const whereClause: any = {};

    // Filter by classroom
    if (classroomId) {
      whereClause.classroomId = classroomId;
    }

    // Filter by specific student ID
    if (studentId) {
      whereClause.studentId = studentId;
    }

    // Filter by date
    // Support both goodDate (single date) and startDate/endDate (range)
    if (goodDate) {
      // Single date filter - exact match
      whereClause.goodDate = new Date(goodDate);
    } else if (startDate || endDate) {
      // Date range filter
      whereClause.goodDate = {
        ...(startDate ? { gte: new Date(startDate) } : {}),
        ...(endDate ? { lte: new Date(endDate) } : {}),
      };
    }

    // If fullName is provided, we need to search students first
    if (fullName && !studentId) {
      // Use raw query to search students by full name (supports "firstName lastName" search)
      const students = await findStudentsByFullName(fullName);

      if (students.length > 0) {
        whereClause.studentKey = { in: students.map((s) => s.id) };
      } else {
        // If no students found, return empty result
        return [];
      }
    }

    return prisma.goodnessIndividual.findMany({
      where: whereClause,
      skip,
      take,
      include: {
        student: {
          include: {
            user: { select: userMinimalSelect },
            classroom: true,
          },
        },
      },
      orderBy: { goodDate: "desc" },
    });
  }

  /**
   * จัดอันดับนักเรียนตามคะแนนความดีรวม โดยให้ database aggregate คะแนนรายคน
   * แล้วดึงข้อมูลเฉพาะนักเรียนในหน้านั้น แทนการโหลดทุกรายการพร้อม
   * student/user/classroom ซ้ำ ๆ มาทั้งหมด
   *
   * จัดกลุ่มด้วย studentKey (ตัวนักเรียนจริง) เพราะรายการบางส่วนเก็บ studentId
   * เป็น cuid แทนรหัสนักเรียน ทำให้นักเรียนคนเดียวกันถูกนับเป็น 2 แถว
   */
  static async summary(params: {
    classroomId?: string;
    startDate?: string;
    endDate?: string;
    skip?: number;
    take?: number;
  }): Promise<GoodnessSummary> {
    const {
      classroomId,
      startDate,
      endDate,
      skip = 0,
      take = DEFAULT_SUMMARY_PAGE_SIZE,
    } = params;

    const where: Prisma.GoodnessIndividualWhereInput = {
      ...(classroomId ? { classroomId } : {}),
      ...(startDate || endDate
        ? {
            goodDate: {
              ...(startDate ? { gte: new Date(startDate) } : {}),
              ...(endDate ? { lte: new Date(endDate) } : {}),
            },
          }
        : {}),
    };

    // รวมคะแนนรายคนทั้งหมดใน query เดียว (ข้อมูลที่ได้เล็ก: แถวละ 1 นักเรียน)
    const totals = await prisma.goodnessIndividual.groupBy({
      by: ["studentKey"],
      where,
      _sum: { goodnessScore: true },
    });

    // เรียงในแอปเอง: นักเรียนที่มีแต่รายการคะแนน null จะได้ SUM เป็น null ซึ่ง PostgreSQL
    // วางไว้ก่อนคะแนนจริงเวลาเรียง DESC จึงนับ null เป็น 0 ก่อนเรียง
    // คะแนนเท่ากันเรียงด้วย studentKey เพื่อให้ลำดับคงที่ทุกครั้ง
    totals.sort(
      (a, b) =>
        (b._sum.goodnessScore ?? 0) - (a._sum.goodnessScore ?? 0) ||
        a.studentKey.localeCompare(b.studentKey),
    );

    const total = totals.length;
    const page = totals.slice(skip, skip + take);

    if (page.length === 0) {
      return { total, rows: [] };
    }

    const studentKeys = page.map((entry) => entry.studentKey);

    // ดึงเฉพาะนักเรียนในหน้านี้ และรายการความดีของนักเรียนเหล่านั้น
    const [students, records] = await Promise.all([
      prisma.student.findMany({
        where: { id: { in: studentKeys } },
        select: {
          id: true,
          studentId: true,
          user: {
            select: { account: { select: { firstName: true, lastName: true, title: true } } },
          },
          classroom: { select: { name: true } },
        },
      }),
      prisma.goodnessIndividual.findMany({
        where: { ...where, studentKey: { in: studentKeys } },
        select: {
          id: true,
          studentKey: true,
          goodnessDetail: true,
          goodnessScore: true,
          goodDate: true,
          image: true,
        },
        orderBy: [{ goodDate: "desc" }, { id: "asc" }],
      }),
    ]);

    const studentsByKey = new Map(students.map((student) => [student.id, student]));
    const recordsByStudentKey = new Map<string, GoodnessSummaryRecord[]>();

    for (const { studentKey, ...record } of records) {
      const studentRecords = recordsByStudentKey.get(studentKey);
      if (studentRecords) {
        studentRecords.push(record);
      } else {
        recordsByStudentKey.set(studentKey, [record]);
      }
    }

    const rows = page.map((entry, index) => {
      const student = studentsByKey.get(entry.studentKey);
      const account = student?.user?.account;

      return {
        runningNumber: skip + index + 1,
        studentKey: entry.studentKey,
        studentCode: student?.studentId ?? "",
        title: account?.title ?? "",
        firstName: account?.firstName ?? "",
        lastName: account?.lastName ?? "",
        classroomName: student?.classroom?.name ?? "",
        goodnessScore: entry._sum.goodnessScore ?? 0,
        records: recordsByStudentKey.get(entry.studentKey) ?? [],
      };
    });

    return { total, rows };
  }

  static async delete(id: string) {
    await prisma.goodnessIndividual.delete({ where: { id } });
  }

  static async resetAllRecords(resetBy: string, client: AuditClientMeta = {}) {
    const count = await prisma.goodnessIndividual.count();
    await prisma.$transaction([
      prisma.goodnessIndividual.deleteMany({}),
      prisma.auditLog.create({
        data: {
          action: "RESET_ALL_GOODNESS_RECORDS",
          model: "GoodnessIndividual",
          detail: `Reset all goodness summary records (${count} records)`,
          oldValue: String(count),
          newValue: "0",
          ipAddr: client.ipAddr ?? null,
          browser: client.browser ?? null,
          createdBy: resetBy,
        },
      }),
    ]);
    return { deleted: count };
  }
}
