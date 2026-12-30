/**
 * Query Keys Configuration
 * Centralized query keys for React Query
 *
 * Benefits:
 * - Type-safe query keys
 * - Easy invalidation
 * - Consistent naming
 * - Auto-completion
 *
 * Pattern:
 * - Base key: ['entity']
 * - List: ['entity', 'list', filters]
 * - Detail: ['entity', 'detail', id]
 * - Related: ['entity', id, 'relation']
 */

/**
 * Statistics Query Keys
 */
export const statisticsKeys = {
  all: ['statistics'] as const,
  term: (params: {
    startDate: string;
    endDate: string;
    academicYear?: string;
    departmentId?: string;
    programId?: string;
  }) => [...statisticsKeys.all, 'term', params] as const,
};

export const academicCalendarKeys = {
  all: ['academic-calendar'] as const,
  settings: () => [...academicCalendarKeys.all, 'settings'] as const,
  events: () => [...academicCalendarKeys.all, 'events'] as const,
  eventList: (filters: import('@/types/apps/academic-calendar').CalendarEventFilters) =>
    [...academicCalendarKeys.events(), filters] as const,
};

/**
 * Students Query Keys
 */
export const studentKeys = {
  all: ['students'] as const,
  lists: () => [...studentKeys.all, 'list'] as const,
  list: (filters?: Record<string, any>) => [...studentKeys.lists(), filters] as const,
  searches: () => [...studentKeys.all, 'search'] as const,
  search: (query?: Record<string, any>) => [...studentKeys.searches(), query] as const,
  details: () => [...studentKeys.all, 'detail'] as const,
  detail: (id: string) => [...studentKeys.details(), id] as const,
  trophy: (id: string) => [...studentKeys.detail(id), 'trophy'] as const,
  searchWithParams: (params?: { classroomId?: string | null; search?: Record<string, any> | null }) =>
    [...studentKeys.all, 'search-with-params', params] as const,
};

/**
 * Departments Query Keys
 */
export const departmentKeys = {
  all: ['departments'] as const,
  lists: () => [...departmentKeys.all, 'list'] as const,
  list: (filters?: Record<string, any>) => [...departmentKeys.lists(), filters] as const,
  details: () => [...departmentKeys.all, 'detail'] as const,
  detail: (id: string) => [...departmentKeys.details(), id] as const,
};

/**
 * Programs Query Keys
 */
export const programKeys = {
  all: ['programs'] as const,
  lists: () => [...programKeys.all, 'list'] as const,
  list: (filters?: Record<string, any>) => [...programKeys.lists(), filters] as const,
  details: () => [...programKeys.all, 'detail'] as const,
  detail: (id: string) => [...programKeys.details(), id] as const,
};

/**
 * Teachers Query Keys
 */
export const teacherKeys = {
  all: ['teachers'] as const,
  lists: () => [...teacherKeys.all, 'list'] as const,
  list: (filters?: Record<string, any>) => [...teacherKeys.lists(), filters] as const,
  pages: () => [...teacherKeys.lists(), 'page'] as const,
  page: (query: { q?: string; skip: number; take: number }) => [...teacherKeys.pages(), query] as const,
  stats: (q: string = '') => [...teacherKeys.all, 'stats', q] as const,
  details: () => [...teacherKeys.all, 'detail'] as const,
  detail: (id: string) => [...teacherKeys.details(), id] as const,
  classrooms: (id: string) => [...teacherKeys.detail(id), 'classrooms'] as const,
  logins: (id: string, year?: number) => [...teacherKeys.detail(id), 'logins', year] as const,
  students: (id: string) => [...teacherKeys.detail(id), 'students'] as const,
};

/**
 * Classrooms Query Keys
 */
export const classroomKeys = {
  all: ['classrooms'] as const,
  lists: () => [...classroomKeys.all, 'list'] as const,
  list: (filters?: Record<string, any>) => [...classroomKeys.lists(), filters] as const,
  details: () => [...classroomKeys.all, 'detail'] as const,
  detail: (id: string) => [...classroomKeys.details(), id] as const,
  students: (id: string) => [...classroomKeys.detail(id), 'students'] as const,
};

/**
 * Check-in Query Keys
 */
export const checkInKeys = {
  all: ['check-in'] as const,
  reports: () => [...checkInKeys.all, 'report'] as const,
  termSummaries: () => [...checkInKeys.reports(), 'term-summary'] as const,
  summaryOptions: () => [...checkInKeys.termSummaries(), 'options'] as const,
  termSummary: (params: { academicYear: number | null; term: 1 | 2 }) =>
    [...checkInKeys.termSummaries(), params] as const,
  adminReport: (params: { startDate: string; endDate: string }) => [...checkInKeys.reports(), 'admin', params] as const,
  report: (params: { teacherId?: string; classroomId?: string; date?: string }) =>
    [...checkInKeys.reports(), params] as const,
  daily: (params: { teacherId: string; classroomId: string; date: string }) =>
    [...checkInKeys.reports(), 'daily', params] as const,
};

/**
 * Activity Check-in Query Keys
 */
export const activityCheckInKeys = {
  all: ['activity-check-in'] as const,
  reports: () => [...activityCheckInKeys.all, 'report'] as const,
  adminReport: (params: { startDate: string; endDate: string; activityType: string }) =>
    [...activityCheckInKeys.reports(), 'admin', params] as const,
  report: (params: { teacher: string; classroom: string; date?: string; activityType?: string }) =>
    [...activityCheckInKeys.reports(), params] as const,
  daily: (params: { teacherId: string; classroomId: string; startDate: string; activityType?: string }) =>
    [...activityCheckInKeys.reports(), 'daily', params] as const,
};

/**
 * Goodness Records Query Keys
 */
export const goodnessKeys = {
  all: ['goodness'] as const,
  lists: () => [...goodnessKeys.all, 'list'] as const,
  list: (filters?: Record<string, any>) => [...goodnessKeys.lists(), filters] as const,
  student: (studentId: string) => [...goodnessKeys.all, 'student', studentId] as const,
};

/**
 * Badness Records Query Keys
 */
export const badnessKeys = {
  all: ['badness'] as const,
  lists: () => [...badnessKeys.all, 'list'] as const,
  list: (filters?: Record<string, any>) => [...badnessKeys.lists(), filters] as const,
  student: (studentId: string) => [...badnessKeys.all, 'student', studentId] as const,
};

/**
 * Visits Query Keys
 */
export const visitKeys = {
  all: ['visits'] as const,
  lists: () => [...visitKeys.all, 'list'] as const,
  list: (filters?: Record<string, any>) => [...visitKeys.lists(), filters] as const,
  details: () => [...visitKeys.all, 'detail'] as const,
  detail: (id: string) => [...visitKeys.details(), id] as const,
  student: (studentId: string) => [...visitKeys.all, 'student', studentId] as const,
};

/**
 * Users Query Keys
 */
export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (filters?: Record<string, any>) => [...userKeys.lists(), filters] as const,
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
  current: () => [...userKeys.all, 'current'] as const,
  security: (id: string) => [...userKeys.detail(id), 'security'] as const,
  auditLogs: (
    userName: string | null,
    params: { skip?: number; take?: number; type?: string; date?: string; q?: string; actor?: string } = {},
  ) => [...userKeys.all, 'audit-logs', userName, params] as const,
};

/**
 * System Settings Query Keys
 */
export const permissionKeys = {
  all: ['permissions'] as const,
  mine: (role?: string) => [...permissionKeys.all, 'mine', ...(role ? [role] : [])] as const,
  roles: () => [...permissionKeys.all, 'roles'] as const,
};

export const systemSettingsKeys = {
  all: ['system-settings'] as const,
  config: () => [...systemSettingsKeys.all, 'config'] as const,
};

export const privacyKeys = {
  all: ['privacy'] as const,
  policy: () => [...privacyKeys.all, 'policy'] as const,
  consents: () => [...privacyKeys.all, 'consents'] as const,
  myRequests: () => [...privacyKeys.all, 'requests', 'me'] as const,
  allRequests: (status?: string) => [...privacyKeys.all, 'requests', 'all', status ?? 'all'] as const,
};

/**
 * Helper function to invalidate all queries for an entity
 *
 * Example:
 * ```ts
 * queryClient.invalidateQueries({ queryKey: studentKeys.all });
 * ```
 */
export const queryKeys = {
  appearance: (userId: string) => ['appearance', userId] as const,
  academicYears: {
    all: ['academic-years'] as const,
    context: () => ['academic-years', 'context'] as const,
    management: () => ['academic-years', 'management'] as const,
  },
  academicCalendar: academicCalendarKeys,
  statistics: statisticsKeys,
  students: studentKeys,
  departments: departmentKeys,
  programs: programKeys,
  teachers: teacherKeys,
  classrooms: classroomKeys,
  checkIn: checkInKeys,
  activityCheckIn: activityCheckInKeys,
  goodness: goodnessKeys,
  badness: badnessKeys,
  visits: visitKeys,
  users: userKeys,
  systemSettings: systemSettingsKeys,
  permissions: permissionKeys,
  privacy: privacyKeys,
} as const;
