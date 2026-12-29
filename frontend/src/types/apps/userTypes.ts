// User domain type definitions
import { UserDataType, Account, Teacher, Student, Department } from '@/context/types';

export type { UserDataType, Account, Teacher, Student, Department };

// API Request/Response types
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordResponse {
  success: boolean;
  message: string;
  data?: UserDataType;
}

export interface ResetPasswordByAdminRequest {
  teacher: {
    id: string;
  };
  newPassword: string;
}

export type AuditLogType = 'login' | 'other';

export interface AuditLogParams {
  /** null คือของทุกคน ซึ่ง backend ให้เฉพาะผู้ดูแลระบบ */
  userName: string | null;
  /** ชื่อหรือชื่อผู้ใช้ของคนที่ทำรายการ ใช้กับประวัติของทุกคน */
  actor?: string;
  skip?: number;
  take?: number;
  type?: AuditLogType;
  /** วันตามเวลาไทย รูปแบบ YYYY-MM-DD */
  date?: string;
  /** ชื่อหรือรหัสที่อยู่ในรายละเอียด */
  q?: string;
}

export interface AuditLog {
  id: string;
  action: 'CheckIn' | 'Login' | string;
  model: string;
  recordId: string | null;
  fieldName: string | null;
  oldValue: string | null;
  newValue: string | null;
  detail: string;
  ipAddr: string;
  browser: string;
  device: string;
  createdAt: Date;
  createdBy: string;
  userId?: string;
  /** มีเฉพาะประวัติของทุกคน และเป็น null เมื่อผู้ใช้ถูกลบไปแล้ว */
  actor?: { username: string; name: string | null; role: string | null } | null;
}

/** Backend ส่งกลับเป็น plain array หรือ object { data, total } */
export type AuditLogsResponse = AuditLog[] | { data: AuditLog[]; total: number };

export interface UserByIdResponse {
  data: UserDataType;
}

export interface CreateUserRequest {
  username: string;
  email?: string;
  password: string;
  role: string;
  account?: Partial<Account>;
  teacher?: Partial<Teacher>;
  student?: Partial<Student>;
}

export interface UpdateUserRequest extends Partial<CreateUserRequest> {
  id: string;
}

// Error types
export interface ApiError {
  message: string;
  statusCode?: number;
  error?: string;
  details?: Record<string, any>;
}
