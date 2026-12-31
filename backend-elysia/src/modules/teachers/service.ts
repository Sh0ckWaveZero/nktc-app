import type { Prisma } from "../../../generated/client";
import { prisma } from "@/libs/prisma";
import { teacherInclude, type TeacherModel } from "./model";
import { userMinimalSelect } from "@/libs/prisma/userSelectExclude";
import { hash } from "bcryptjs";
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from "@/libs/errors";
import { Role } from "../../../generated/client";
import { createLogger } from "@/infrastructure/logging";
import { encryptIdCard, maskIdCard } from "@/libs/id-card";
import * as XLSX from "xlsx";

const log = createLogger();
const bangkokDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Bangkok",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

type LoginCountByUserSummary = {
  date: string;
  count: number;
};

const LOGIN_RESET_ACTION = "RESET_ALL_TEACHER_LOGIN_DAYS";

/** การรีเซ็ตเริ่มนับใหม่จากเวลานี้ ประวัติการเข้าสู่ระบบก่อนหน้ายังอยู่ครบ */
const findLastLoginReset = async (): Promise<Date | undefined> =>
  (
    await prisma.auditLog.findFirst({
      where: { action: LOGIN_RESET_ACTION },
      orderBy: { createdAt: "desc" },
      select: { createdAt: true },
    })
  )?.createdAt;

const loginsSinceReset = (usernames: string[], lastReset?: Date) => ({
  createdBy: { in: usernames },
  action: { equals: "Login", mode: "insensitive" as const },
  ...(lastReset && { createdAt: { gt: lastReset } }),
});

const LOGIN_HISTORY_DAYS = 365;
const DAY_MS = 24 * 60 * 60 * 1000;

const buildLoginCountByUsername = (
  auditLogs: Array<{ createdAt: Date; createdBy: string | null }>,
) => {
  return auditLogs.reduce<Record<string, Record<string, number>>>(
    (acc, auditLog) => {
      if (!auditLog.createdBy) {
        return acc;
      }

      const dateKey = bangkokDateFormatter.format(auditLog.createdAt);
      const dateCounts = acc[auditLog.createdBy] ?? {};

      dateCounts[dateKey] = (dateCounts[dateKey] ?? 0) + 1;
      acc[auditLog.createdBy] = dateCounts;

      return acc;
    },
    {},
  );
};

const stripSensitive = (teacher: any) => {
  const { user, classrooms, ...rest } = teacher;
  return {
    ...rest,
    user: user
      ? (() => {
          const { password, accessToken, refreshToken, expiresAt, account, ...u } = user;
          return {
            ...u,
            ...(account !== undefined
              ? {
                  account: account
                    ? {
                        ...account,
                        ...("idCard" in account ? { idCard: maskIdCard(account.idCard) } : {}),
                      }
                    : account,
                }
              : {}),
          };
        })()
      : user,
    teacherOnClassroom: classrooms?.map((c: any) => c.classroomId) || [],
    classroomNames:
      classrooms?.map((c: any) => c.classroom?.name).filter(Boolean) || [],
    classrooms,
  };
};

const buildSearchWhere = (q?: string) =>
  q
    ? {
        OR: [
          { teacherId: { contains: q, mode: "insensitive" as const } },
          {
            user: {
              username: { contains: q, mode: "insensitive" as const },
            },
          },
          {
            user: {
              account: {
                firstName: { contains: q, mode: "insensitive" as const },
              },
            },
          },
          {
            user: {
              account: {
                lastName: { contains: q, mode: "insensitive" as const },
              },
            },
          },
        ],
      }
    : undefined;

/** ข้อมูลเดิมเก็บสถานะไว้หลายแบบ เช่น Active, true หรือเว้นว่าง จึงนับทุกคนที่ไม่ได้ปิดใช้งาน */
const ACTIVE_TEACHER: Prisma.TeacherWhereInput = {
  OR: [{ status: null }, { NOT: { status: { in: ["inactive", "false"], mode: "insensitive" } } }],
};

export abstract class TeacherService {
  static async search(params: TeacherModel["searchQuery"]) {
    const { q, skip = 0, take = 20 } = params;
    log.info("[TeacherService] search", { query: q, skip, take });
    const whereCondition = buildSearchWhere(q);

    const data = await prisma.teacher.findMany({
      where: whereCondition,
      skip,
      take,
      orderBy: {
        user: {
          username: "asc",
        },
      },
      include: teacherInclude,
    });

    const total = await prisma.teacher.count({
      where: whereCondition,
    });

    const usernames = data
      .map((teacher) => teacher.user?.username)
      .filter((username): username is string => Boolean(username));

    const loginCountByUsername =
      usernames.length > 0
        ? buildLoginCountByUsername(
            await prisma.auditLog.findMany({
              where: loginsSinceReset(usernames, await findLastLoginReset()),
              select: {
                createdAt: true,
                createdBy: true,
              },
            }),
          )
        : {};

    log.debug("[TeacherService] search result", { count: data.length, total });
    return {
      data: data.map((teacher) => {
        const username = teacher.user?.username;
        const loginCountByUser: LoginCountByUserSummary[] = username
          ? Object.entries(loginCountByUsername[username] ?? {})
              .sort(([leftDate], [rightDate]) => leftDate.localeCompare(rightDate))
              .map(([date, count]) => ({ date, count }))
          : [];

        return {
          ...stripSensitive(teacher),
          loginCountByUser,
        };
      }),
      total,
    };
  }

  static async stats(params: TeacherModel["statsQuery"]) {
    const whereCondition = buildSearchWhere(params.q);
    const [total, active, withClassrooms] = await Promise.all([
      prisma.teacher.count({ where: whereCondition }),
      prisma.teacher.count({
        where: { AND: [whereCondition ?? {}, ACTIVE_TEACHER] },
      }),
      prisma.teacher.count({
        where: { ...whereCondition, classrooms: { some: {} } },
      }),
    ]);
    log.debug("[TeacherService] stats", { total, active, withClassrooms });
    return { total, active, withClassrooms };
  }

  static async resetAllLoginDays(resetBy: { username: string }) {
    const teachers = await prisma.teacher.findMany({
      select: {
        id: true,
        user: {
          select: {
            username: true,
          },
        },
      },
    });

    const usernames = teachers
      .map((teacher) => teacher.user?.username)
      .filter((username): username is string => Boolean(username));

    const count =
      usernames.length > 0
        ? await prisma.auditLog.count({
            where: loginsSinceReset(usernames, await findLastLoginReset()),
          })
        : 0;

    await prisma.auditLog.create({
      data: {
        action: LOGIN_RESET_ACTION,
        model: "Teacher",
        detail: `Reset login day history for ${usernames.length} teachers`,
        oldValue: String(count),
        newValue: "0",
        createdBy: resetBy.username,
      },
    });

    log.info("[TeacherService] reset all login days", {
      teacherCount: usernames.length,
      loginCount: count,
      resetBy: resetBy.username,
    });

    return {
      deleted: count,
      teacherCount: usernames.length,
    };
  }

  static async create(data: TeacherModel["createBody"]) {
    const { user, teacher } = data;
    const isDefaultPassword = !teacher.password;
    const hashedPassword = await hash(teacher.password || "password123", 12);

    const status = this.normalizeStatus(
      teacher.status === "true"
        ? "active"
        : teacher.status === "false"
          ? "inactive"
          : teacher.status,
    );

    try {
      const existingUser = await prisma.user.findUnique({
        where: { username: teacher.username },
      });
      if (existingUser) {
        log.warn("[TeacherService] create - duplicate username", {
          username: teacher.username,
        });
        throw new ConflictError("Username already exists", "username");
      }

      const result = await prisma.user.create({
        data: {
          username: teacher.username,
          password: hashedPassword,
          email: teacher.email || null,
          role: (teacher.role || "Teacher") as Role,
          status: status,
          mustChangePassword: isDefaultPassword,
          createdBy: user?.id || "system",
          updatedBy: user?.id || "system",
          account: {
            create: {
              title: teacher.title || null,
              firstName: teacher.firstName || "",
              lastName: teacher.lastName || "",
              idCard: encryptIdCard(teacher.idCard || null),
              birthDate: teacher.birthDate ? new Date(teacher.birthDate) : null,
              avatar: teacher.avatar || null,
              createdBy: user?.id || "system",
              updatedBy: user?.id || "system",
            },
          },
          teacher: {
            create: {
              jobTitle: teacher.jobTitle || null,
              academicStanding: teacher.academicStanding || null,
              status: status,
              createdBy: user?.id || "system",
              updatedBy: user?.id || "system",
            },
          },
        },
        include: {
          account: true,
          teacher: true,
        },
      });
      log.info("[TeacherService] create success", { userId: result.id });
      return { id: result.id, teacherId: result.teacher?.id };
    } catch (error) {
      throw error;
    }
  }

  static async update(id: string, data: TeacherModel["updateBody"]) {
    const { user, teacher, account } = data;
    log.info("[TeacherService] update", { id });

    const normalizedStatus = teacher?.status
      ? this.normalizeStatus(teacher.status)
      : undefined;

    await prisma.$transaction(async (tx) => {
      const existingTeacher = await tx.teacher.findUnique({
        where: { id },
        select: { userId: true },
      });
      if (!existingTeacher) {
        throw new NotFoundError("Teacher not found");
      }

      if (
        account?.id ||
        account?.firstName !== undefined ||
        account?.lastName !== undefined ||
        account?.title !== undefined ||
        account?.idCard !== undefined ||
        account?.birthDate !== undefined ||
        account?.avatar !== undefined
      ) {
        if (!existingTeacher.userId) {
          throw new ForbiddenError("Teacher is not linked to an account");
        }
        if (account?.id) {
          const targetAccount = await tx.account.findUnique({
            where: { id: account.id },
            select: { userId: true },
          });
          if (!targetAccount || targetAccount.userId !== existingTeacher.userId) {
            throw new ForbiddenError("Account does not belong to this teacher");
          }
        }
        await tx.account.update({
          where: { userId: existingTeacher.userId },
          data: {
            ...(account.firstName !== undefined ? { firstName: account.firstName } : {}),
            ...(account.lastName !== undefined ? { lastName: account.lastName } : {}),
            ...(account.title !== undefined ? { title: account.title } : {}),
            ...(account.idCard !== undefined ? { idCard: encryptIdCard(account.idCard || null) } : {}),
            ...(account.birthDate !== undefined
              ? { birthDate: account.birthDate ? new Date(account.birthDate) : null }
              : {}),
            ...(account.avatar !== undefined ? { avatar: account.avatar } : {}),
            updatedBy: user?.id,
          },
        });
        log.debug("[TeacherService] update - account updated", {
          userId: existingTeacher.userId,
        });
      }

      if (normalizedStatus && existingTeacher.userId) {
        await tx.user.update({
          where: { id: existingTeacher.userId },
          data: {
            status: normalizedStatus,
            updatedBy: user?.id,
          },
        });
      }

      await tx.teacher.update({
        where: { id },
        data: {
          jobTitle: teacher?.jobTitle,
          status: normalizedStatus,
        },
      });
    });

    const result = await prisma.teacher.findUnique({
      where: { id },
      include: teacherInclude,
    });
    log.info("[TeacherService] update success", { id });
    return result ? stripSensitive(result) : null;
  }

  static async delete(id: string) {
    log.info("[TeacherService] delete", { id });

    await prisma.$transaction(async (tx) => {
      const teacher = await tx.teacher.findUnique({
        where: { id },
        select: { userId: true },
      });
      if (teacher?.userId) {
        await tx.user.delete({ where: { id: teacher.userId } });
        log.info("[TeacherService] delete success - deleted user", {
          userId: teacher.userId,
        });
      } else {
        await tx.teacher.delete({ where: { id } });
        log.info("[TeacherService] delete success - deleted teacher", { id });
      }
    });
  }

  static async updateProfile(id: string, data: any) {
    log.info("[TeacherService] updateProfile", { id });

    const { teacher: teacherData, account: accountData, classrooms } = data as {
      teacher: { id: string; jobTitle?: string; academicStanding?: string; departmentId?: string; status?: string };
      account: { title?: string; firstName?: string; lastName?: string; birthDate?: string | null; idCard?: string; avatar?: string | null };
      classrooms?: string[];
    };

    await prisma.$transaction(async (tx) => {
      const existing = await tx.teacher.findUnique({
        where: { id },
        select: { userId: true },
      });

      if (existing?.userId && accountData) {
        await tx.account.update({
          where: { userId: existing.userId },
          data: {
            ...(accountData.title !== undefined ? { title: accountData.title } : {}),
            ...(accountData.firstName !== undefined ? { firstName: accountData.firstName } : {}),
            ...(accountData.lastName !== undefined ? { lastName: accountData.lastName } : {}),
            ...(accountData.idCard !== undefined ? { idCard: encryptIdCard(accountData.idCard) } : {}),
            ...(accountData.avatar !== undefined ? { avatar: accountData.avatar } : {}),
            ...(accountData.birthDate !== undefined
              ? { birthDate: accountData.birthDate ? new Date(accountData.birthDate) : null }
              : {}),
          },
        });
        log.debug("[TeacherService] updateProfile - account updated", { userId: existing.userId });
      }

      if (teacherData) {
        await tx.teacher.update({
          where: { id },
          data: {
            ...(teacherData.jobTitle !== undefined ? { jobTitle: teacherData.jobTitle } : {}),
            ...(teacherData.academicStanding !== undefined
              ? { academicStanding: teacherData.academicStanding }
              : {}),
            ...(teacherData.departmentId !== undefined ? { departmentId: teacherData.departmentId } : {}),
            ...(teacherData.status !== undefined ? { status: teacherData.status } : {}),
          },
        });
        log.debug("[TeacherService] updateProfile - teacher updated", { id });
      }
    });

    if (classrooms !== undefined) {
      await this.updateClassrooms(id, classrooms);
    }

    const updated = await prisma.teacher.findUnique({ where: { id }, include: teacherInclude });
    log.info("[TeacherService] updateProfile success", { id });
    return updated ? stripSensitive(updated) : null;
  }

  static async updateClassrooms(id: string, classrooms: string[]) {
    log.info("[TeacherService] updateClassrooms", {
      id,
      classroomCount: classrooms?.length || 0,
    });

    await prisma.$transaction(async (tx) => {
      await tx.teacherOnClassroom.deleteMany({
        where: { teacherId: id },
      });
      if (classrooms?.length) {
        await tx.teacherOnClassroom.createMany({
          data: classrooms.map((classroomId) => ({
            teacherId: id,
            classroomId,
          })),
        });
      }
      await tx.teacher.update({
        where: { id },
        data: {
          classroomIds: classrooms || [],
        },
      });
    });

    const updated = await prisma.teacher.findUnique({
      where: { id },
      include: teacherInclude,
    });
    log.info("[TeacherService] updateClassrooms success", {
      id,
      added: classrooms?.length || 0,
    });
    return updated ? stripSensitive(updated) : null;
  }

  /** การใช้งานรายวันตามเวลาไทย ทั้งลงชื่อเข้าใช้และรายการที่ทำ ไม่ขึ้นกับการรีเซ็ตจำนวนวัน */
  static async getLoginHistory(id: string, year?: number, now = new Date()) {
    const teacher = await prisma.teacher.findUnique({
      where: { id },
      select: { user: { select: { id: true, username: true } } },
    });
    if (!teacher) throw new NotFoundError("Teacher not found");

    const today = bangkokDateFormatter.format(now);
    const currentYear = Number(today.slice(0, 4));
    if (year !== undefined && year > currentYear) throw new BadRequestError("Year is in the future");
    const from = year
      ? `${year}-01-01`
      : bangkokDateFormatter.format(new Date(now.getTime() - (LOGIN_HISTORY_DAYS - 1) * DAY_MS));
    const to = year && year < currentYear ? `${year}-12-31` : today;

    const user = teacher.user;
    // รายการเก่าบางส่วนเก็บ id แทนชื่อผู้ใช้
    const createdBy = { in: user ? [user.username, user.id] : [] };
    const firstLog = user
      ? await prisma.auditLog.findFirst({
          where: { createdBy },
          orderBy: { createdAt: "asc" },
          select: { createdAt: true },
        })
      : null;
    const firstYear = firstLog ? Number(bangkokDateFormatter.format(firstLog.createdAt).slice(0, 4)) : currentYear;
    const years = Array.from({ length: currentYear - firstYear + 1 }, (_, index) => currentYear - index);

    const logs = user
      ? await prisma.auditLog.findMany({
          where: {
            createdBy,
            createdAt: {
              gte: new Date(`${from}T00:00:00+07:00`),
              lt: new Date(Date.parse(`${to}T00:00:00+07:00`) + DAY_MS),
            },
          },
          orderBy: { createdAt: "asc" },
          select: { action: true, createdAt: true },
        })
      : [];

    const days = new Map<string, { date: string; logins: string[]; actionCount: number; failedCount: number }>();
    for (const { action, createdAt } of logs) {
      const type = action?.toLowerCase();
      if (type === "logout") continue;
      const date = bangkokDateFormatter.format(createdAt);
      const day = days.get(date) ?? { date, logins: [], actionCount: 0, failedCount: 0 };
      if (type === "login") day.logins.push(createdAt.toISOString());
      else if (type === "loginfailed") day.failedCount += 1;
      else day.actionCount += 1;
      days.set(date, day);
    }

    return { from, to, years, days: [...days.values()] };
  }

  static async getStudents(teacherId: string) {
    log.info("[TeacherService] getStudents", { teacherId });
    try {
      const assignments = await prisma.teacherOnClassroom.findMany({
        where: { teacherId },
        select: { classroomId: true },
      });
      const classroomIds = assignments.map((a) => a.classroomId);
      const result = await prisma.student.findMany({
        where: { classroomId: { in: classroomIds } },
        include: {
          user: { select: userMinimalSelect },
          classroom: true,
          program: true,
          level: true,
        },
      });
      log.debug("[TeacherService] getStudents result", {
        classroomIds,
        count: result.length,
      });
      return result;
    } catch (error) {
      throw error;
    }
  }

  static async getClassroomsWithStudents(teacherId: string) {
    log.info("[TeacherService] getClassroomsWithStudents", { teacherId });

    const assignments = await prisma.teacherOnClassroom.findMany({
      where: { teacherId },
      select: { classroomId: true },
    });
    const classroomIds = assignments.map((a) => a.classroomId);

    const [classrooms, students] = await Promise.all([
      prisma.classroom.findMany({
        where: { id: { in: classroomIds } },
        include: {
          program: true,
          department: true,
          level: true,
        },
      }),
      prisma.student.findMany({
        where: { classroomId: { in: classroomIds } },
        include: {
          user: { select: userMinimalSelect },
          _count: {
            select: {
              goodnessIndividual: true,
              badnessIndividual: true,
            },
          },
        },
      }),
    ]);

    const mapped = classrooms.map((c) => ({
      ...c,
      students: students.filter((s) => s.classroomId === c.id),
    }));
    log.debug("[TeacherService] getClassroomsWithStudents result", {
      classrooms: classrooms.length,
      students: students.length,
    });
    return mapped;
  }

  static generateTemplate(): Buffer {
    const headers = [
      [
        "ชื่อผู้ใช้*",
        "รหัสครู",
        "คำนำหน้า",
        "ชื่อ*",
        "นามสกุล*",
        "เลขบัตรประชาชน",
        "วันเกิด",
        "อีเมล",
        "เบอร์โทร",
        "ตำแหน่ง",
        "วิทยฐานะ",
        "สถานะ",
      ],
    ];
    const worksheet = XLSX.utils.aoa_to_sheet(headers);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "ครูและบุคลากร");
    return XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;
  }

  static async importFromXLSX(fileBase64: string, createdBy: string) {
    const buffer = Buffer.from(fileBase64, "base64");
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
      raw: false,
      defval: "",
    });

    if (rows.length === 0) {
      throw new BadRequestError(
        "ไม่พบข้อมูลสำหรับนำเข้า กรุณากรอกข้อมูลอย่างน้อย 1 แถว",
      );
    }

    const schema: Record<string, string[]> = {
      username: ["ชื่อผู้ใช้*", "ชื่อผู้ใช้"],
      teacherId: ["รหัสครู*", "รหัสครู"],
      title: ["คำนำหน้า"],
      firstName: ["ชื่อ*", "ชื่อ"],
      lastName: ["นามสกุล*", "นามสกุล"],
      idCard: ["เลขบัตรประชาชน*", "เลขบัตรประชาชน", "เลขบัตร"],
      birthDate: ["วันเกิด*", "วันเกิด"],
      email: ["อีเมล*", "อีเมล", "email", "Email"],
      phone: ["เบอร์โทร*", "เบอร์โทร", "โทรศัพท์"],
      jobTitle: ["ตำแหน่ง*", "ตำแหน่ง"],
      academicStanding: ["วิทยฐานะ*", "วิทยฐานะ"],
      status: ["สถานะ*", "สถานะ"],
    };

    let imported = 0;
    let updated = 0;
    const errors: Array<{ row: number; message: string }> = [];
    const seenUsernames = new Set<string>();

    for (let index = 0; index < rows.length; index += 1) {
      const row = rows[index];
      const rowNumber = index + 2;

      try {
        const record: Record<string, string> = {};

        for (const [field, columns] of Object.entries(schema)) {
          const value = columns
            .map((column) => row[column])
            .find(
              (columnValue) =>
                typeof columnValue === "string" &&
                columnValue.trim().length > 0,
            );

          if (typeof value === "string") {
            record[field] = value.trim();
          }
        }

        const username = record.username?.trim();
        const firstName = record.firstName?.trim();
        const lastName = record.lastName?.trim();

        if (!username) {
          errors.push({ row: rowNumber, message: "กรุณากรอกชื่อผู้ใช้" });
          continue;
        }

        if (!firstName) {
          errors.push({ row: rowNumber, message: "กรุณากรอกชื่อ" });
          continue;
        }

        if (!lastName) {
          errors.push({ row: rowNumber, message: "กรุณากรอกนามสกุล" });
          continue;
        }

        const normalizedUsername = username.toLowerCase();

        if (seenUsernames.has(normalizedUsername)) {
          errors.push({
            row: rowNumber,
            message: `ชื่อผู้ใช้ ${username} ซ้ำภายในไฟล์`,
          });
          continue;
        }

        seenUsernames.add(normalizedUsername);

        const normalizedTeacherId = record.teacherId?.trim() || username;
        const normalizedStatus = this.normalizeStatus(record.status);
        const birthDate = this.parseBirthDate(record.birthDate, rowNumber);
        const normalizedEmail = record.email?.trim() || null;
        const normalizedPhone = record.phone?.trim() || null;
        const normalizedIdCard = encryptIdCard(record.idCard?.trim() || null);
        const normalizedTitle = record.title?.trim() || null;
        const normalizedJobTitle = record.jobTitle?.trim() || null;
        const normalizedAcademicStanding =
          record.academicStanding?.trim() || null;

        const [existingUser, conflictingEmail, conflictingTeacherId] =
          await Promise.all([
            prisma.user.findUnique({
              where: { username },
              include: {
                account: true,
                teacher: true,
              },
            }),
            normalizedEmail
              ? prisma.user.findFirst({
                  where: {
                    email: normalizedEmail,
                    NOT: { username },
                  },
                  select: { id: true },
                })
              : Promise.resolve(null),
            prisma.teacher.findFirst({
              where: {
                teacherId: normalizedTeacherId,
                ...(username
                  ? {
                      NOT: {
                        user: {
                          username,
                        },
                      },
                    }
                  : {}),
              },
              select: { id: true },
            }),
          ]);

        if (conflictingEmail) {
          errors.push({
            row: rowNumber,
            message: `อีเมล ${normalizedEmail} ถูกใช้งานแล้ว`,
          });
          continue;
        }

        if (conflictingTeacherId) {
          errors.push({
            row: rowNumber,
            message: `รหัสครู ${normalizedTeacherId} ถูกใช้งานแล้ว`,
          });
          continue;
        }

        if (existingUser && !existingUser.teacher) {
          if (existingUser.role !== Role.Teacher) {
            errors.push({
              row: rowNumber,
              message: `ชื่อผู้ใช้ ${username} ถูกใช้งานโดยบัญชีประเภทอื่น (ไม่ใช่ครู)`,
            });
            continue;
          }

          await prisma.$transaction(async (tx) => {
            await tx.user.update({
              where: { id: existingUser.id },
              data: {
                email: normalizedEmail,
                status: normalizedStatus,
                updatedBy: createdBy,
              },
            });

            if (existingUser.account?.id) {
              await tx.account.update({
                where: { id: existingUser.account.id },
                data: {
                  title: normalizedTitle,
                  firstName,
                  lastName,
                  idCard: normalizedIdCard,
                  birthDate,
                  phone: normalizedPhone,
                  updatedBy: createdBy,
                },
              });
            } else {
              await tx.account.create({
                data: {
                  userId: existingUser.id,
                  title: normalizedTitle,
                  firstName,
                  lastName,
                  idCard: normalizedIdCard,
                  birthDate,
                  phone: normalizedPhone,
                  createdBy,
                  updatedBy: createdBy,
                },
              });
            }

            await tx.teacher.create({
              data: {
                userId: existingUser.id,
                teacherId: normalizedTeacherId,
                jobTitle: normalizedJobTitle,
                academicStanding: normalizedAcademicStanding,
                status: normalizedStatus,
                createdBy,
                updatedBy: createdBy,
              },
            });
          });

          imported += 1;
          continue;
        }

        if (existingUser?.teacher) {
          const teacherRecordId = existingUser.teacher.id;
          await prisma.$transaction(async (tx) => {
            await tx.user.update({
              where: { id: existingUser.id },
              data: {
                email: normalizedEmail,
                status: normalizedStatus,
                updatedBy: createdBy,
              },
            });

            if (existingUser.account?.id) {
              await tx.account.update({
                where: { id: existingUser.account.id },
                data: {
                  title: normalizedTitle,
                  firstName,
                  lastName,
                  idCard: normalizedIdCard,
                  birthDate,
                  phone: normalizedPhone,
                  updatedBy: createdBy,
                },
              });
            } else {
              await tx.account.create({
                data: {
                  userId: existingUser.id,
                  title: normalizedTitle,
                  firstName,
                  lastName,
                  idCard: normalizedIdCard,
                  birthDate,
                  phone: normalizedPhone,
                  createdBy,
                  updatedBy: createdBy,
                },
              });
            }

            await tx.teacher.update({
              where: { id: teacherRecordId },
              data: {
                teacherId: normalizedTeacherId,
                jobTitle: normalizedJobTitle,
                academicStanding: normalizedAcademicStanding,
                status: normalizedStatus,
                updatedBy: createdBy,
              },
            });
          });

          imported += 1;
          updated += 1;
          continue;
        }

        const hashedPassword = await hash(username, 12);

        await prisma.$transaction(async (tx) => {
          const user = await tx.user.create({
            data: {
              username,
              password: hashedPassword,
              email: normalizedEmail,
              role: Role.Teacher,
              status: normalizedStatus,
              mustChangePassword: true,
              createdBy,
              updatedBy: createdBy,
            },
          });

          await tx.account.create({
            data: {
              userId: user.id,
              title: normalizedTitle,
              firstName,
              lastName,
              idCard: normalizedIdCard,
              birthDate,
              phone: normalizedPhone,
              createdBy,
              updatedBy: createdBy,
            },
          });

          await tx.teacher.create({
            data: {
              userId: user.id,
              teacherId: normalizedTeacherId,
              jobTitle: normalizedJobTitle,
              academicStanding: normalizedAcademicStanding,
              status: normalizedStatus,
              createdBy,
              updatedBy: createdBy,
            },
          });
        });

        imported += 1;
      } catch (error) {
        errors.push({
          row: rowNumber,
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }

    const failed = errors.length;
    const created = imported - updated;

    return {
      success: failed === 0,
      message:
        imported === 0
          ? `นำเข้าได้ 0 จาก ${rows.length} รายการ`
          : `สำเร็จ ${imported} รายการ (เพิ่มใหม่ ${created} / อัปเดต ${updated})`,
      total: rows.length,
      imported,
      updated,
      failed,
      errors,
    };
  }

  private static normalizeStatus(status?: string) {
    const normalizedStatus = status?.trim().toLowerCase();

    if (!normalizedStatus) {
      return "active";
    }

    if (
      normalizedStatus === "active" ||
      normalizedStatus === "เปิดใช้งาน" ||
      normalizedStatus === "ใช้งาน"
    ) {
      return "active";
    }

    if (
      normalizedStatus === "inactive" ||
      normalizedStatus === "ปิดใช้งาน" ||
      normalizedStatus === "ไม่ใช้งาน"
    ) {
      return "inactive";
    }

    throw new BadRequestError(
      "สถานะต้องเป็น active, inactive, เปิดใช้งาน หรือ ปิดใช้งาน",
      "status",
    );
  }

  private static parseBirthDate(value?: string, rowNumber?: number) {
    const normalizedValue = value?.trim();

    if (!normalizedValue) {
      return null;
    }

    const parsedDate = new Date(normalizedValue);

    if (Number.isNaN(parsedDate.getTime())) {
      throw new BadRequestError(
        `แถว ${rowNumber ?? "-"} วันเกิดไม่ถูกต้อง กรุณาใช้รูปแบบวันที่ที่ระบบอ่านได้`,
        "birthDate",
      );
    }

    return parsedDate;
  }
}
