import type { StatusTone } from '@/@core/components/dashboard/StatusBadge';
import { formatDateThai } from '@/utils/datetime';

export interface NamedRecord {
  id?: string;
  name?: string | null;
}

export interface ClassroomRelationRecord {
  name?: string | null;
  classroom?: NamedRecord | null;
}

export interface ViewedUserAccount {
  id?: string;
  title?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  avatar?: string | null;
  phone?: string | null;
  idCard?: string | null;
  birthDate?: string | null;
  addressLine1?: string | null;
  subdistrict?: string | null;
  district?: string | null;
  province?: string | null;
  postcode?: string | null;
}

export interface ViewedUser {
  id?: string;
  username?: string;
  role?: string;
  status?: string | null;
  mustChangePassword?: boolean | null;
  lockedAt?: string | null;
  lockedReason?: string | null;
  lastLoginAt?: string | null;
  email?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  account?: ViewedUserAccount | null;
  teacher?: {
    id?: string;
    teacherId?: string | null;
    jobTitle?: string | null;
    academicStanding?: string | null;
    status?: string | null;
    department?: NamedRecord | null;
    classrooms?: ClassroomRelationRecord[] | null;
  } | null;
  student?: {
    id?: string;
    studentId?: string | null;
    status?: string | null;
    studentStatus?: string | null;
    department?: NamedRecord | null;
    classroom?: NamedRecord | null;
  } | null;
}

export interface BadgeInfo {
  label: string;
  tone: StatusTone;
}

const ROLE_BADGES: Record<string, BadgeInfo> = {
  Admin: { label: 'ผู้ดูแลระบบ', tone: 'primary' },
  Executive: { label: 'ผู้บริหาร', tone: 'info' },
  Teacher: { label: 'ครู', tone: 'info' },
  Student: { label: 'นักเรียน', tone: 'success' },
  Parent: { label: 'ผู้ปกครอง', tone: 'warning' },
  User: { label: 'ผู้ใช้งาน', tone: 'neutral' },
};

const ACCOUNT_STATUS_BADGES: Record<string, BadgeInfo> = {
  active: { label: 'ใช้งานอยู่', tone: 'success' },
  must_change_password: { label: 'รอเปลี่ยนรหัสผ่าน', tone: 'warning' },
  locked_inactivity: { label: 'ถูกล็อก (ไม่ใช้งาน)', tone: 'error' },
  locked_admin: { label: 'ถูกล็อก (ผู้ดูแล)', tone: 'error' },
  inactive: { label: 'ระงับบัญชี', tone: 'error' },
  suspended: { label: 'ระงับบัญชี', tone: 'error' },
};

export const formatUserValue = (value: string | null | undefined): string => {
  if (value === null || value === undefined) return '-';
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : '-';
};

export const getRoleBadgeInfo = (role?: string | null): BadgeInfo => {
  if (!role) return { label: '-', tone: 'neutral' };
  return ROLE_BADGES[role] ?? { label: role, tone: 'neutral' };
};

export const getAccountStatusInfo = (
  status?: string | null,
  security?: { mustChangePassword?: boolean | null; lockedAt?: string | null; lockedReason?: string | null },
): BadgeInfo | null => {
  if (status?.toLowerCase() === 'inactive') return ACCOUNT_STATUS_BADGES.suspended;
  if (security?.lockedAt) {
    return security.lockedReason === 'inactivity'
      ? ACCOUNT_STATUS_BADGES.locked_inactivity
      : ACCOUNT_STATUS_BADGES.locked_admin;
  }
  if (security?.mustChangePassword) return ACCOUNT_STATUS_BADGES.must_change_password;
  if (!status) return null;
  return ACCOUNT_STATUS_BADGES[status] ?? { label: status, tone: 'neutral' };
};

export const getUserFullName = (user?: ViewedUser | null): string => {
  const account = user?.account;
  if (!account) return user?.username || '-';
  const fullName = `${account.title ?? ''}${account.firstName ?? ''} ${account.lastName ?? ''}`.trim();
  return fullName || user?.username || '-';
};

export const getUserInitialsName = (user?: ViewedUser | null): string => {
  const account = user?.account;
  const name = `${account?.firstName ?? ''} ${account?.lastName ?? ''}`.trim();
  return name || user?.username || '?';
};

export const getTeacherClassroomNames = (classrooms?: ClassroomRelationRecord[] | null): string[] => {
  if (!Array.isArray(classrooms)) return [];
  return classrooms
    .map((entry) => entry.name ?? entry.classroom?.name ?? null)
    .map((name) => name?.trim() ?? '')
    .filter((name) => name.length > 0);
};

export const formatUserAddress = (account?: ViewedUserAccount | null): string | null => {
  if (!account) return null;
  const parts = [account.addressLine1, account.subdistrict, account.district, account.province, account.postcode]
    .map((part) => part?.trim() ?? '')
    .filter((part) => part.length > 0);
  return parts.length > 0 ? parts.join(' ') : null;
};

export const formatUserDateThai = (value?: string | null): string | null => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return formatDateThai(date);
};

export const getPhoneHref = (phone?: string | null): string | null => {
  if (!phone) return null;
  const cleaned = phone.trim().replaceAll(/[^\d+]/g, '');
  const digitCount = cleaned.replaceAll('+', '').length;
  return digitCount >= 3 ? `tel:${cleaned}` : null;
};

export const getEmailHref = (email?: string | null): string | null => {
  if (!email) return null;
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? `mailto:${trimmed}` : null;
};
