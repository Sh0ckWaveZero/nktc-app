export const Roles = {
  Admin: 'Admin',
  Executive: 'Executive',
  Teacher: 'Teacher',
  Student: 'Student',
  Parent: 'Parent',
} as const;

export type Role = (typeof Roles)[keyof typeof Roles];
