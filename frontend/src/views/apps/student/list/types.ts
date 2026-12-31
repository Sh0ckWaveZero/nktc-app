export interface StudentListRow {
  id: string;
  isGraduation?: boolean;
  studentStatus?: string;
  classroom?: { name?: string } | null;
  user?: {
    username?: string;
    account?: { title?: string; firstName?: string; lastName?: string; avatar?: string };
    authUser?: { twoFactorEnabled?: boolean; _count?: { passkeys?: number } } | null;
  };
}

export interface ClassroomFilterOption {
  id: string;
  name?: string;
  department?: { name?: string; icon?: string | null } | null;
}
