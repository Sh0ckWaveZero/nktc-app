// ** Types
import { Department } from '@/context/types';

export type Classroom = {
  id?: string;
  classroomId?: string;
  name?: string;
  description?: string;
  levelId?: string;
  programId?: string;
  departmentId?: string;
  status?: string | null;
  createdAt?: string;
  updatedAt?: string;
  updatedBy?: string;
  createdBy?: string;
  level?: Level;
  program?: Program;
  department?: Department;
  teacherIds?: string[];
  levelClassroomIds?: string[];
};

export type Level = {
  id?: string;
  levelId?: string;
  levelName?: string;
  levelFullName?: string;
  createdAt?: string;
  updatedAt?: string;
  updatedBy?: string;
  createdBy?: string;
};

export type Program = {
  id?: string;
  programId?: string;
  name?: string;
  description?: string;
  levelId?: string;
  departmentId?: string;
  status?: string | null;
  createdAt?: string;
  updatedAt?: string;
  updatedBy?: string;
  createdBy?: string;
  level?: Level;
};
