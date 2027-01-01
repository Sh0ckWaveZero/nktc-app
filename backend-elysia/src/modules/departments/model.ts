import { t, type UnwrapSchema } from "elysia";

const departmentIcon = t.Optional(
  t.Nullable(
    t.String({
      maxLength: 65536,
      pattern:
        "^data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABg[A-Za-z0-9+/]+={0,2}$",
    }),
  ),
);

const teacherMemberSelect = {
  select: {
    id: true,
    jobTitle: true,
    adminPosition: true,
    adminDivision: true,
    user: {
      select: {
        role: true,
        account: {
          select: {
            title: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
      },
    },
  },
} as const;

export const DepartmentModel = {
  departmentBody: t.Object({
    departmentId: t.String(),
    name: t.String(),
    icon: departmentIcon,
    headTeacherId: t.Optional(t.Nullable(t.String())),
    supervisorTeacherId: t.Optional(t.Nullable(t.String())),
    description: t.Optional(t.String()),
    status: t.Optional(t.String()),
  }),
  departmentPartial: t.Partial(
    t.Object({
      name: t.String(),
      departmentId: t.Optional(t.String()),
      icon: departmentIcon,
      headTeacherId: t.Optional(t.Nullable(t.String())),
      supervisorTeacherId: t.Optional(t.Nullable(t.String())),
      description: t.Optional(t.String()),
      status: t.Optional(t.String()),
    }),
  ),
  executivePositionBody: t.Object({
    adminPosition: t.Union([
      t.Literal("director"),
      t.Literal("deputy_director"),
      t.Null(),
    ]),
    adminDivision: t.Optional(t.Nullable(t.String({ maxLength: 100 }))),
  }),
  uploadBody: t.Object({
    file: t.String(),
  }),
} as const;

export type DepartmentModel = {
  [k in keyof typeof DepartmentModel]: UnwrapSchema<
    (typeof DepartmentModel)[k]
  >;
};

export const departmentInclude = {
  headTeacher: teacherMemberSelect,
  supervisorTeacher: teacherMemberSelect,
  _count: {
    select: {
      teacher: true,
      student: true,
      program: true,
      classroom: true,
    },
  },
} as const;
