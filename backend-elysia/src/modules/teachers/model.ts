import { t, type UnwrapSchema } from "elysia";
import { userPublicSelect } from "@/libs/prisma/userSelectExclude";

export const TeacherModel = {
  searchQuery: t.Object({
    q: t.Optional(t.String()),
    skip: t.Optional(t.Numeric()),
    take: t.Optional(t.Numeric()),
  }),
  /** ปี ค.ศ. ถ้าไม่ส่งคือ 365 วันล่าสุด */
  loginHistoryQuery: t.Object({ year: t.Optional(t.Integer({ minimum: 2000, maximum: 2200 })) }),
  statsQuery: t.Object({
    q: t.Optional(t.String()),
  }),
  uploadBody: t.Object({
    file: t.String(),
  }),
  classroomsBody: t.Object({
    classrooms: t.Array(t.String()),
  }),
  createBody: t.Object({
    user: t.Object({
      id: t.String(),
    }),
    teacher: t.Object({
      username: t.String(),
      password: t.String(),
      fullName: t.Optional(t.String()),
      firstName: t.String(),
      lastName: t.String(),
      title: t.Optional(t.String()),
      idCard: t.Optional(t.String()),
      birthDate: t.Optional(t.Union([t.String(), t.Null()])),
      avatar: t.Optional(t.Union([t.String(), t.Null()])),
      email: t.Optional(t.String()),
      phone: t.Optional(t.String()),
      jobTitle: t.Optional(t.String()),
      academicStanding: t.Optional(t.String()),
      role: t.String(),
      status: t.Optional(t.String()),
    }),
    account: t.Optional(t.Object({})),
  }),
  updateBody: t.Object({
    user: t.Object({
      id: t.String(),
    }),
    teacher: t.Object({
      id: t.String(),
      jobTitle: t.Optional(t.String()),
      academicStanding: t.Optional(t.String()),
      departmentId: t.Optional(t.String()),
      status: t.Optional(t.String()),
    }),
    account: t.Object({
      id: t.Optional(t.String()),
      title: t.Optional(t.String()),
      firstName: t.Optional(t.String()),
      lastName: t.Optional(t.String()),
      birthDate: t.Optional(t.Union([t.String(), t.Null()])),
      idCard: t.Optional(t.String()),
      avatar: t.Optional(t.Union([t.String(), t.Null()])),
    }),
    classrooms: t.Optional(t.Array(t.String())),
  }),
} as const;

export type TeacherModel = {
  [k in keyof typeof TeacherModel]: UnwrapSchema<(typeof TeacherModel)[k]>;
};

export const teacherInclude = {
  user: {
    select: {
      ...userPublicSelect,
      email: true,
      authUser: {
        select: {
          twoFactorEnabled: true,
          _count: { select: { passkeys: true } },
        },
      },
    },
  },
  department: true,
  program: true,
  classrooms: {
    include: {
      classroom: {
        include: {
          program: true,
          department: true,
          level: true,
        },
      },
    },
  },
} as const;
