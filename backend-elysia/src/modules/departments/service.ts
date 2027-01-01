import { prisma } from "@/libs/prisma";
import { BadRequestError, ConflictError, NotFoundError } from "@/libs/errors";
import { departmentInclude } from "./model";
import * as XLSX from "xlsx";

export abstract class DepartmentService {
  static async getAll() {
    return prisma.department.findMany({
      include: departmentInclude,
      orderBy: [{ name: "asc" }, { departmentId: "asc" }],
    });
  }

  static async getById(id: string) {
    const department = await prisma.department.findUnique({
      where: { id },
      include: departmentInclude,
    });

    if (!department) {
      throw new NotFoundError("Department not found");
    }

    return department;
  }

  static async getOrgChart() {
    const [executiveTeachers, departments] = await Promise.all([
      prisma.teacher.findMany({
        where: {
          adminPosition: { in: ["director", "deputy_director"] },
          user: { is: { role: { not: "Admin" } } },
        },
        select: {
          id: true,
          adminPosition: true,
          adminDivision: true,
          department: { select: { name: true } },
          user: {
            select: {
              role: true,
              account: { select: { title: true, firstName: true, lastName: true, avatar: true } },
            },
          },
        },
      }),
      prisma.department.findMany({
        include: {
          ...departmentInclude,
          classroom: {
            select: {
              id: true,
              name: true,
              level: { select: { levelName: true } },
              _count: { select: { student: true } },
            },
          },
        },
        orderBy: [{ name: "asc" }, { departmentId: "asc" }],
      }),
    ]);

    const executives = executiveTeachers
      .filter((item) => item.user?.role !== "Admin")
      .map((item) => {
        const displayName =
          [item.user?.account?.firstName, item.user?.account?.lastName].filter(Boolean).join(" ") || "-";
        const adminPosition = item.adminPosition === "director" ? "director" : "deputy_director";
        const rank = adminPosition === "director" ? 0 : 1;
        return {
          teacherId: item.id,
          name: displayName,
          avatar: item.user?.account?.avatar ?? null,
          adminPosition: adminPosition as "director" | "deputy_director",
          adminDivision: adminPosition === "deputy_director" ? item.adminDivision?.trim() || null : null,
          departmentName: item.department?.name ?? null,
          rank,
        };
      })
      .sort((a, b) => a.rank - b.rank || (a.adminDivision ?? "").localeCompare(b.adminDivision ?? "", "th") || a.name.localeCompare(b.name, "th"))
      .map(({ rank: _rank, ...rest }) => rest);

    const LEVEL_ORDER = ["ปวช.", "ปวส.", "ป.ตรี", "ปริญญาตรี"];
    const getLevelRank = (name: string) => {
      const idx = LEVEL_ORDER.indexOf(name);
      return idx === -1 ? 99 : idx;
    };

    const departmentNodes = departments.map((dept) => {
      const head = dept.headTeacher?.user?.role === "Admin" ? null : dept.headTeacher;
      const headName = head
        ? [head.user?.account?.firstName, head.user?.account?.lastName].filter(Boolean).join(" ") || "-"
        : null;
      const supervisor = dept.supervisorTeacher?.user?.role === "Admin" ? null : dept.supervisorTeacher;

      const levelMap = new Map<string, { levelName: string; classroomCount: number; studentCount: number }>();
      for (const room of dept.classroom) {
        const levelName = room.level?.levelName?.trim() || "ไม่ระบุระดับ";
        const current = levelMap.get(levelName) ?? { levelName, classroomCount: 0, studentCount: 0 };
        current.classroomCount += 1;
        current.studentCount += room._count.student;
        levelMap.set(levelName, current);
      }
      const levels = [...levelMap.values()].sort(
        (a, b) => getLevelRank(a.levelName) - getLevelRank(b.levelName) || a.levelName.localeCompare(b.levelName, "th"),
      );

      return {
        id: dept.id,
        departmentId: dept.departmentId,
        name: dept.name ?? "-",
        icon: dept.icon,
        status: dept.status,
        supervisorTeacherId: supervisor?.id ?? null,
        headTeacher: head
          ? {
              teacherId: head.id,
              name: headName ?? "-",
              avatar: head.user?.account?.avatar ?? null,
              jobTitle: head.jobTitle ?? null,
            }
          : null,
        teacherCount: dept._count.teacher,
        classroomCount: dept._count.classroom,
        studentCount: dept._count.student,
        programCount: dept._count.program,
        levels,
      };
    });

    return { executives, departments: departmentNodes };
  }

  static async updateExecutivePosition(
    teacherId: string,
    body: { adminPosition: "director" | "deputy_director" | null; adminDivision?: string | null },
    updatedBy?: string,
  ) {
    const teacher = await prisma.teacher.findUnique({
      where: { id: teacherId },
      select: { id: true, user: { select: { role: true } } },
    });
    if (!teacher) {
      throw new NotFoundError("ไม่พบบุคลากรที่เลือก");
    }
    if (teacher.user?.role === "Admin") {
      throw new BadRequestError("ไม่สามารถกำหนดบัญชีผู้ดูแลระบบในผังบริหารได้", "teacherId");
    }

    const adminPosition = body.adminPosition;
    const adminDivision =
      adminPosition === "deputy_director" ? body.adminDivision?.trim() || null : null;

    return prisma.teacher.update({
      where: { id: teacher.id },
      data: { adminPosition, adminDivision, updatedBy },
      select: {
        id: true,
        adminPosition: true,
        adminDivision: true,
        user: {
          select: {
            account: { select: { firstName: true, lastName: true, avatar: true } },
          },
        },
      },
    });
  }

  private static async validateTeacherReference(
    teacherId: string | null | undefined,
    field: "headTeacherId" | "supervisorTeacherId",
    roleLabel: string,
  ): Promise<string | null | undefined> {
    if (teacherId === undefined) return undefined;
    if (teacherId === null) return null;
    const trimmed = teacherId.trim();
    if (!trimmed) return null;
    const teacher = await prisma.teacher.findUnique({
      where: { id: trimmed },
      select: { id: true, user: { select: { role: true } } },
    });
    if (!teacher) {
      throw new BadRequestError(`ไม่พบครูผู้สอนที่เลือกเป็น${roleLabel}`, field);
    }
    if (teacher.user?.role === "Admin") {
      throw new BadRequestError(`ไม่สามารถเลือกบัญชีผู้ดูแลระบบเป็น${roleLabel}ได้`, field);
    }
    return teacher.id;
  }

  static async create(data: {
    name: string;
    departmentId: string;
    icon?: string | null;
    headTeacherId?: string | null;
    supervisorTeacherId?: string | null;
    description?: string;
    status?: string;
    createdBy?: string;
  }) {
    const payload = this.normalizePayload(data, {
      requireDepartmentId: true,
    });
    const [headTeacherId, supervisorTeacherId] = await Promise.all([
      this.validateTeacherReference(data.headTeacherId, "headTeacherId", "หัวหน้าแผนก"),
      this.validateTeacherReference(data.supervisorTeacherId, "supervisorTeacherId", "ผู้กำกับดูแลแผนก"),
    ]);
    await this.ensureUnique(payload);

    return prisma.department.create({
      data: {
        ...payload,
        ...(headTeacherId !== undefined ? { headTeacherId } : {}),
        ...(supervisorTeacherId !== undefined ? { supervisorTeacherId } : {}),
        createdBy: data.createdBy,
        updatedBy: data.createdBy,
      },
      include: departmentInclude,
    });
  }

  static async update(
    id: string,
    data: {
      name?: string;
      departmentId?: string;
      icon?: string | null;
      headTeacherId?: string | null;
      supervisorTeacherId?: string | null;
      description?: string;
      status?: string;
      updatedBy?: string;
    },
  ) {
    const currentDepartment = await this.getById(id);

    if (
      data.departmentId !== undefined &&
      data.departmentId.trim() !== (currentDepartment.departmentId ?? "")
    ) {
      throw new BadRequestError("ไม่สามารถแก้ไขรหัสแผนกได้", "departmentId");
    }

    const payload = this.normalizePayload({
      ...data,
      departmentId: undefined,
    });
    const [headTeacherId, supervisorTeacherId] = await Promise.all([
      this.validateTeacherReference(data.headTeacherId, "headTeacherId", "หัวหน้าแผนก"),
      this.validateTeacherReference(data.supervisorTeacherId, "supervisorTeacherId", "ผู้กำกับดูแลแผนก"),
    ]);
    await this.ensureUnique(payload, id);

    return prisma.department.update({
      where: { id },
      data: {
        ...payload,
        ...(headTeacherId !== undefined ? { headTeacherId } : {}),
        ...(supervisorTeacherId !== undefined ? { supervisorTeacherId } : {}),
        updatedBy: data.updatedBy,
      },
      include: departmentInclude,
    });
  }
static async delete(id: string) {
    const department = await this.getById(id);
    const linkedRecords =
      department._count.teacher +
      department._count.student +
      department._count.program +
      department._count.classroom;

    if (linkedRecords > 0) {
      throw new BadRequestError(
        "ไม่สามารถลบแผนกที่ยังมีข้อมูลครู นักเรียน สาขา หรือห้องเรียนเชื่อมอยู่",
      );
    }

    await prisma.department.delete({ where: { id } });
  }

  static async importFromXLSX(fileBase64: string, userId: string) {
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

    const schema: Record<string, string> = {
      "รหัสแผนก*": "departmentId",
      "ชื่อแผนก*": "name",
      คำอธิบาย: "description",
      สถานะ: "status",
    };

    let imported = 0;
    let updated = 0;
    const errors: Array<{ row: number; message: string }> = [];

    for (let index = 0; index < rows.length; index++) {
      const row = rows[index];
      const rowNumber = index + 2;

      try {
        const record: Record<string, string> = {};

        for (const [xlsxCol, dbField] of Object.entries(schema)) {
          const value = row[xlsxCol];
          if (typeof value === "string") {
            record[dbField] = value.trim();
          }
        }

        if (!record.departmentId) {
          errors.push({
            row: rowNumber,
            message: "กรุณากรอกรหัสแผนก",
          });
          continue;
        }

        if (!record.name) {
          errors.push({
            row: rowNumber,
            message: "กรุณากรอกชื่อแผนก",
          });
          continue;
        }

        const normalizedStatus = this.normalizeStatus(record.status);

        const existingDepartment = await prisma.department.findFirst({
          where: { departmentId: record.departmentId },
          select: { id: true },
        });

        const conflictingName = await prisma.department.findFirst({
          where: {
            name: {
              equals: record.name,
              mode: "insensitive",
            },
            ...(existingDepartment
              ? { NOT: { id: existingDepartment.id } }
              : {}),
          },
          select: { id: true },
        });

        if (conflictingName) {
          errors.push({
            row: rowNumber,
            message: `ชื่อแผนก ${record.name} มีอยู่แล้ว`,
          });
          continue;
        }

        if (existingDepartment) {
          await prisma.department.update({
            where: { id: existingDepartment.id },
            data: {
              name: record.name,
              description: record.description || null,
              status: normalizedStatus,
              updatedBy: userId,
            },
          });
          imported++;
          updated++;
          continue;
        }

        await prisma.department.create({
          data: {
            departmentId: record.departmentId,
            name: record.name,
            description: record.description || null,
            status: normalizedStatus,
            createdBy: userId,
            updatedBy: userId,
          },
        });
        imported++;
      } catch (error) {
        errors.push({
          row: rowNumber,
          message:
            error instanceof Error ? error.message : "Unknown import error",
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

  static generateTemplate(): Buffer {
    const headers = [["รหัสแผนก*", "ชื่อแผนก*", "คำอธิบาย", "สถานะ"]];
    const worksheet = XLSX.utils.aoa_to_sheet(headers);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "แผนกวิชา");
    return XLSX.write(workbook, {
      type: "buffer",
      bookType: "xlsx",
    }) as Buffer;
  }

  private static normalizePayload(
    data: {
      name?: string;
      departmentId?: string;
      icon?: string | null;
      description?: string;
      status?: string;
    },
    options?: { requireDepartmentId?: boolean },
  ) {
    const normalizedName = data.name?.trim();
    const normalizedDepartmentId = data.departmentId?.trim();
    const normalizedDescription = data.description?.trim();
    const normalizedStatus =
      "status" in data ? this.normalizeStatus(data.status) : undefined;

    if ("name" in data && !normalizedName) {
      throw new BadRequestError("กรุณากรอกชื่อแผนก", "name");
    }

    if (options?.requireDepartmentId && !normalizedDepartmentId) {
      throw new BadRequestError("กรุณากรอกรหัสแผนก", "departmentId");
    }

    return {
      ...(data.icon !== undefined ? { icon: data.icon } : {}),
      ...(normalizedName !== undefined ? { name: normalizedName } : {}),
      ...(normalizedDepartmentId !== undefined
        ? { departmentId: normalizedDepartmentId || null }
        : {}),
      ...(normalizedDescription !== undefined
        ? { description: normalizedDescription || null }
        : {}),
      ...(normalizedStatus !== undefined
        ? { status: normalizedStatus || null }
        : {}),
    };
  }

  private static async ensureUnique(
    data: {
      name?: string;
      departmentId?: string | null;
    },
    excludeId?: string,
  ) {
    if (data.departmentId) {
      const existingDepartmentCode = await prisma.department.findFirst({
        where: {
          departmentId: data.departmentId,
          ...(excludeId ? { NOT: { id: excludeId } } : {}),
        },
        select: { id: true },
      });

      if (existingDepartmentCode) {
        throw new ConflictError("รหัสแผนกนี้ถูกใช้งานแล้ว", "departmentId");
      }
    }

    if (data.name) {
      const existingDepartmentName = await prisma.department.findFirst({
        where: {
          name: {
            equals: data.name,
            mode: "insensitive",
          },
          ...(excludeId ? { NOT: { id: excludeId } } : {}),
        },
        select: { id: true },
      });

      if (existingDepartmentName) {
        throw new ConflictError("ชื่อแผนกนี้มีอยู่แล้ว", "name");
      }
    }
  }

  private static normalizeStatus(status?: string) {
    const normalizedStatus = status?.trim();

    if (!normalizedStatus) {
      return "active";
    }

    if (normalizedStatus === "active" || normalizedStatus === "เปิดใช้งาน") {
      return "active";
    }

    if (normalizedStatus === "inactive" || normalizedStatus === "ปิดใช้งาน") {
      return "inactive";
    }

    throw new BadRequestError(
      "สถานะต้องเป็น active, inactive, เปิดใช้งาน หรือ ปิดใช้งาน",
      "status",
    );
  }
}
