import { useMemo, useState } from 'react';
import type { GridPaginationModel } from '@mui/x-data-grid';
import { keepPreviousData, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';

import { useTeacherStudents } from '@/hooks/queries/useTeachers';
import { useAuth } from '@/hooks/useAuth';
import { toApiDate } from '@/utils/datetime';
import { sortStudentRecordsByStudentId } from '@/utils/student-sort';

import type {
  DailyCheckInRecord,
  DailyReportClassroom,
  DailyReportParams,
  DailyReportRow,
} from '../daily-report.types';

interface ClassroomDailyReport {
  id: string;
  students?: DailyReportRow[];
  reportCheckIn?: DailyCheckInRecord | null;
}

interface UseDailyCheckInReportOptions {
  getQueryKey: (params: DailyReportParams) => QueryKey;
  findDailyReport: (params: DailyReportParams) => Promise<unknown>;
}

const NO_CLASSROOMS: DailyReportClassroom[] = [];

/** Loads the daily report of the chosen classroom and date. A slower answer for an earlier choice is never shown. */
export const useDailyCheckInReport = ({ getQueryKey, findDailyReport }: UseDailyCheckInReportOptions) => {
  const auth = useAuth();
  const queryClient = useQueryClient();
  const teacherId = (auth?.user?.teacher?.id as string) ?? '';
  const {
    data: teacherData,
    isError: hasClassroomError,
    isFetching: isFetchingClassrooms,
    refetch: refetchClassrooms,
  } = useTeacherStudents(teacherId);

  const [selectedClassroomId, setSelectedClassroomId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [chosenPagination, setChosenPagination] = useState<GridPaginationModel | null>(null);

  const classrooms: DailyReportClassroom[] = teacherData?.classrooms ?? NO_CLASSROOMS;
  const classroom = classrooms.find(({ id }) => id === selectedClassroomId) ?? classrooms[0] ?? null;
  const hasNoClassroom = !teacherId || (teacherData !== undefined && classrooms.length === 0);

  const params: DailyReportParams = {
    teacherId,
    classroomId: classroom?.id ?? '',
    startDate: toApiDate(selectedDate),
  };
  const queryKey = getQueryKey(params);
  const {
    data,
    isError: hasReportError,
    isFetching,
    refetch: refetchReport,
  } = useQuery({
    queryKey,
    queryFn: async (): Promise<ClassroomDailyReport | null> => {
      const reports = await findDailyReport(params);
      if (!Array.isArray(reports)) return null;
      return (reports as ClassroomDailyReport[]).find(({ id }) => id === params.classroomId) ?? null;
    },
    enabled: Boolean(classroom),
    placeholderData: keepPreviousData,
    // An edit resends the whole record, so it must never start from a cached copy.
    staleTime: 0,
    gcTime: 0,
    refetchOnReconnect: false,
  });

  const students = useMemo(() => sortStudentRecordsByStudentId(data?.students ?? []), [data]);

  const selectDate = (date: Date | null) => {
    setSelectedDate(date ?? new Date());
    setChosenPagination(null);
  };

  const selectClassroom = (name: string) => {
    const nextClassroom = classrooms.find((item) => item.name === name);
    if (!nextClassroom) return;
    setSelectedClassroomId(nextClassroom.id);
    setChosenPagination(null);
  };

  const reload = async () => {
    await queryClient.invalidateQueries({ queryKey, exact: true });
    setChosenPagination(null);
  };

  // Without its classrooms the page has no report to ask for, so those are fetched again first.
  const isClassroomMissing = hasClassroomError && !teacherData;

  return {
    hasNoClassroom,
    hasLoadError: isClassroomMissing ? !isFetchingClassrooms : hasReportError && !isFetching,
    retry: () => {
      void (isClassroomMissing ? refetchClassrooms() : refetchReport());
    },
    classrooms,
    classroom,
    selectedDate,
    students,
    record: data?.reportCheckIn ?? null,
    isLoading: !classroom || isFetching,
    paginationModel: chosenPagination ?? { page: 0, pageSize: students.length > 0 ? students.length : 10 },
    setPaginationModel: setChosenPagination,
    selectDate,
    selectClassroom,
    reload,
  };
};

export type DailyCheckInReport = ReturnType<typeof useDailyCheckInReport>;
