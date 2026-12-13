import { Classroom } from '@/types/apps/teacherTypes';

// ** Types
export interface LoginCountByUser {
  date: string;
  count: number;
}

export interface TeacherAccount {
  id: string;
  title?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  idCard?: string;
  birthDate?: Date | string | null;
  phone?: string;
}

export interface TeacherAuthUser {
  twoFactorEnabled?: boolean;
  _count?: { passkeys?: number };
}

export interface TeacherUser {
  id: string;
  username: string;
  email?: string;
  role: string;
  account?: TeacherAccount;
  authUser?: TeacherAuthUser;
}

export interface Teacher {
  id: string;
  teacherId?: string;
  jobTitle?: string;
  academicStanding?: string;
  classroomIds?: string[];
  programId?: string;
  departmentId?: string;
  levelClassroomId?: string;
  status?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
  updatedBy?: string;
  createdBy?: string;
  user?: TeacherUser;
  department?: any;
  classrooms?: any[];
  teacherOnClassroom?: string[];
  classroomNames?: string[];
  loginCountByUser?: LoginCountByUser[];
  [key: string]: unknown;
}

export type TeacherArray = Teacher[];

export type TeacherResponse =
  TeacherArray | { data: TeacherArray } | { teachers: TeacherArray } | { items: TeacherArray } | null | undefined;

export interface UpdateClassroomInfo {
  id: string;
  classrooms: string[];
  teacherInfo?: string;
}

export interface AddTeacherInfo {
  fullName: string;
  password: string;
  [key: string]: unknown;
}

export interface UpdateTeacherBody {
  user: { id?: string };
  teacher: Teacher;
  account: { id?: string };
}

// ** Helper Functions
export const extractTeacherArray = (data: TeacherResponse): TeacherArray => {
  if (!data) {
    return [];
  }

  if (Array.isArray(data)) {
    return data;
  }

  if (typeof data === 'object') {
    if ('data' in data && Array.isArray(data.data)) {
      return data.data;
    }
    if ('teachers' in data && Array.isArray(data.teachers)) {
      return data.teachers;
    }
    if ('items' in data && Array.isArray(data.items)) {
      return data.items;
    }
  }

  return [];
};

export const getFullName = (teacher: Teacher): string => {
  const title = teacher.user?.account?.title || '';
  const firstName = teacher.user?.account?.firstName || '';
  const lastName = teacher.user?.account?.lastName || '';
  return `${title}${firstName} ${lastName}`.trim();
};

/** ค้นหาในเครื่องด้วยเงื่อนไขเดียวกับ TeacherService.search เพื่อไม่ต้องโหลดรายชื่อใหม่ทุกครั้งที่พิมพ์ */
export const filterTeachers = (teachers: TeacherArray, query: string): TeacherArray => {
  const keyword = query.trim().toLowerCase();

  if (!keyword) {
    return teachers;
  }

  return teachers.filter((teacher) =>
    [teacher.teacherId, teacher.user?.username, teacher.user?.account?.firstName, teacher.user?.account?.lastName].some(
      (field) => typeof field === 'string' && field.toLowerCase().includes(keyword),
    ),
  );
};

/** สร้าง key ของรายชื่อชั้นเรียนโดยไม่พึ่ง index ของ array ชื่อที่ซ้ำกันจะต่อลำดับที่เจอเข้าไปใน key */
export const getClassroomTooltipRows = (names: string[]): { key: string; name: string }[] => {
  const seenCounts = new Map<string, number>();

  return names.map((name) => {
    const seenCount = seenCounts.get(name) ?? 0;
    seenCounts.set(name, seenCount + 1);

    return { key: seenCount === 0 ? name : `${name}#${seenCount}`, name };
  });
};

/** ข้อความทางเลือกของตัวนับชั้นเรียน สำหรับ screen reader ที่เข้าถึงรายชื่อใน tooltip ไม่ได้ */
export const getClassroomListText = (names: string[]): string =>
  names.length > 0 ? `ครูประจำชั้น ${names.length} ห้อง: ${names.join(', ')}` : 'ยังไม่ได้เลือกเป็นปรึกษา';

export const getClassroomDefaultValues = (currentData: Teacher | null, classrooms: Classroom[]): Classroom[] => {
  const assignedClassroomIds = new Set(currentData?.teacherOnClassroom);

  if (assignedClassroomIds.size === 0) {
    return [];
  }

  return classrooms.filter((item: Classroom) => {
    const classroomId = item.id || item.classroomId;

    return classroomId !== undefined && classroomId !== '' && assignedClassroomIds.has(classroomId);
  });
};

// ** Helper to get flattened data for display
export const getTeacherDisplayData = (teacher: Teacher) => {
  return {
    id: teacher.id,
    username: teacher.user?.username || '',
    email: teacher.user?.email || '',
    role: teacher.user?.role || 'Teacher',
    title: teacher.user?.account?.title || '',
    firstName: teacher.user?.account?.firstName || '',
    lastName: teacher.user?.account?.lastName || '',
    avatar: teacher.user?.account?.avatar || '',
    accountId: teacher.user?.account?.id,
    teacherId: teacher.teacherId || teacher.id,
    jobTitle: teacher.jobTitle || '',
    status: teacher.status || '',
    teacherOnClassroom: teacher.teacherOnClassroom || [],
    classrooms: teacher.classroomNames || [],
    loginCountByUser: teacher.loginCountByUser || [],
  };
};
