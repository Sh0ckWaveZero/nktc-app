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

export const DepartmentModel = {
  departmentBody: t.Object({
    departmentId: t.String(),
    name: t.String(),
    icon: departmentIcon,
    headTeacherId: t.Optional(t.Nullable(t.String())),
    description: t.Optional(t.String()),
    status: t.Optional(t.String()),
  }),
  departmentPartial: t.Partial(
    t.Object({
      name: t.String(),
      departmentId: t.Optional(t.String()),
      icon: departmentIcon,
      headTeacherId: t.Optional(t.Nullable(t.String())),
      description: t.Optional(t.String()),
      status: t.Optional(t.String()),
    }),
  ),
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
  headTeacher: {
    select: {
      id: true,
      jobTitle: true,
      user: {
        select: {
          id: true,
          username: true,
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
  },
  _count: {
    select: {
      teacher: true,
      student: true,
      program: true,
      classroom: true,
    },
  },
} as const;
