import { useMemo, useState } from 'react';
import { toast } from 'react-toastify';

import { useActivityCheckIn, useAddActivityCheckIn } from '@/hooks/queries/useActivityCheckIn';
import { useTeacherStudents } from '@/hooks/queries/useTeachers';
import { useAuth } from '@/hooks/useAuth';
import { toApiDate } from '@/utils/datetime';
import { sortClassroomStudentsByStudentId, sortStudentsByStudentId } from '@/utils/student-sort';

import { fitPageSize, PAGE_SIZE_OPTIONS } from '../../utils/page-size';
import { getSavedCheckIn } from '../saved-check-in.utils';
import { isAttendance, useCheckInDraft } from './useCheckInDraft';

export interface ActivityStudent {
  id: string;
  studentId: string;
  status?: string;
  title?: string;
  firstName?: string;
  lastName?: string;
  user?: { account?: { title?: string; firstName?: string; lastName?: string } | null } | null;
}

interface ActivityClassroom {
  id: string;
  name: string;
  students?: ActivityStudent[] | null;
}

const NO_CLASSROOMS: ActivityClassroom[] = [];

/** Attendance entry for one classroom, date and activity type. */
export const useActivityCheckInEntry = () => {
  const auth = useAuth();
  const teacherId = auth?.user?.teacher?.id as string;
  const { data: teacherData, isLoading: isLoadingTeacherData, isError, refetch } = useTeacherStudents(teacherId);

  const [selectedClassroomId, setSelectedClassroomId] = useState<string | null>(null);
  const [activityType, setActivityType] = useState('CLUB');
  const [entryDate, setEntryDate] = useState(() => new Date());
  const [isDateCleared, setIsDateCleared] = useState(false);
  const [chosenPageSize, setChosenPageSize] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(0);

  const classrooms = useMemo<ActivityClassroom[]>(
    () => (teacherData?.classrooms ? sortClassroomStudentsByStudentId(teacherData.classrooms) : NO_CLASSROOMS),
    [teacherData],
  );
  const classroom = classrooms.find(({ id }) => id === selectedClassroomId) ?? classrooms[0] ?? null;
  const students = useMemo(() => sortStudentsByStudentId(classroom?.students ?? []), [classroom]);
  const selectableStudents = useMemo(() => students.filter(({ status }) => status !== 'internship'), [students]);

  const checkInDate = toApiDate(entryDate);
  const { data: checkInData, isLoading: isLoadingCheckIn } = useActivityCheckIn({
    teacher: teacherId,
    classroom: classroom?.id ?? '',
    date: isDateCleared ? undefined : checkInDate,
    activityType,
  });
  const addCheckInMutation = useAddActivityCheckIn();
  const [isSaving, setIsSaving] = useState(false);

  const savedCheckIn = getSavedCheckIn(checkInData, { classroomId: classroom?.id, checkInDate, activityType });
  const hasSavedCheckIn = savedCheckIn !== null;
  const { draft, toggleStudent, toggleAll, clearStatuses, changeNote, discard } = useCheckInDraft(
    `${classroom?.id}|${checkInDate}|${activityType}`,
  );
  const { present, absent, note } = savedCheckIn ?? draft;
  const pendingCount = selectableStudents.length - present.length - absent.length;
  const isComplete = pendingCount === 0 && selectableStudents.length > 0;

  const toggleStatus = ({ field, row }: { field: string; row: ActivityStudent }) => {
    if (isSaving || hasSavedCheckIn || row.status === 'internship' || !isAttendance(field)) return;
    toggleStudent(field, row.id);
  };

  const toggleEveryone = ({ field }: { field: string }) => {
    if (isSaving || hasSavedCheckIn || !isAttendance(field)) return;
    toggleAll(
      field,
      selectableStudents.map(({ id }) => id),
    );
  };

  const save = async () => {
    if (!classroom || isSaving) return;
    if (!isComplete || hasSavedCheckIn) {
      toast.error('กรุณาเช็คชื่อของนักเรียนทุกคนให้ครบถ้วน');
      return;
    }

    setIsSaving(true);
    try {
      await addCheckInMutation.mutateAsync({
        teacherId,
        classroomId: classroom.id,
        present,
        absent,
        checkInDate,
        status: '1',
        activityType,
        note: note.trim() || undefined,
      });
      discard();
      toast.success('บันทึกเช็คชื่อสำเร็จ');
    } catch {
      toast.error('บันทึกไม่สำเร็จ กรุณาลองใหม่');
    } finally {
      setIsSaving(false);
    }
  };

  const changeActivityType = (type: string) => {
    setActivityType(type);
    discard();
  };

  const changeDate = (date: Date | null) => {
    // Clearing the field means today.
    setEntryDate(date ?? new Date());
    setIsDateCleared(date === null);
    discard();
  };

  const changeClassroom = (classroomName: string) => {
    const nextClassroom = classrooms.find(({ name }) => name === classroomName);
    if (!nextClassroom) return;

    setSelectedClassroomId(nextClassroom.id);
    setChosenPageSize(null);
    setCurrentPage(0);
    discard();
  };

  const changePagination = ({ page, pageSize }: { page: number; pageSize: number }) => {
    setCurrentPage(page);
    setChosenPageSize(PAGE_SIZE_OPTIONS.includes(pageSize) ? pageSize : PAGE_SIZE_OPTIONS[0]);
  };

  return {
    hasLoadError: isError,
    retry: () => void refetch(),
    classrooms,
    classroom,
    students,
    activityType,
    entryDate,
    selectedDate: isDateCleared ? null : entryDate,
    present,
    absent,
    note,
    pendingCount,
    clearStatuses,
    hasSavedCheckIn,
    isSaving,
    isLoading: isLoadingTeacherData || isLoadingCheckIn,
    currentPage,
    pageSize: chosenPageSize ?? fitPageSize(students.length),
    toggleStatus,
    toggleEveryone,
    save,
    changeActivityType,
    changeDate,
    changeClassroom,
    changePagination,
    changeNote,
  };
};
