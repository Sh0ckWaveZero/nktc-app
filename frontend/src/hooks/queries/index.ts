/**
 * React Query Hooks Export File
 * Centralized exports for all query hooks
 */

// Auth hooks
export * from './useAuth';

// Statistics hooks
export * from './useStatistics';

// Students hooks
export * from './useStudents';

// Departments & Programs hooks
export * from './useDepartments';

// Users hooks
export * from './useUsers';
export * from './useUser';

// User Projects hooks
export * from './useUserProjects';

// Check-in hooks
export * from './useCheckIn';

// Classrooms hooks
export * from './useClassrooms';

// Teachers hooks
export {
  fetchAllTeachers,
  useImportTeachers,
  useTeacherFeed,
  useTeacherPage,
  useTeacherStats,
  useTeachers,
} from './useTeachers';
export type { TeacherImportResult, TeacherPage, TeacherPageQuery, TeacherStats } from './useTeachers';

// Goodness Records hooks
export * from './useGoodness';

// Badness Records hooks
export * from './useBadness';

// Visits hooks
export * from './useVisits';

// Reports hooks
export * from './useReports';

// System Settings hooks
export * from './useSystemSettings';
