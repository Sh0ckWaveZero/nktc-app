import { useState } from 'react';

type Attendance = 'present' | 'absent';

interface CheckInDraft {
  contextKey: string;
  present: string[];
  absent: string[];
  /** The list last filled from its column header, which the next click on that header clears. */
  filledList: Attendance | null;
  note: string;
}

const EMPTY_DRAFT: CheckInDraft = { contextKey: '', present: [], absent: [], filledList: null, note: '' };

export const isAttendance = (field: string): field is Attendance => field === 'present' || field === 'absent';

/**
 * Ticks and note that are not saved yet. They belong to one `contextKey` (classroom, date and activity),
 * so they can never be saved for another one.
 */
export const useCheckInDraft = (contextKey: string) => {
  const [storedDraft, setStoredDraft] = useState<CheckInDraft>(EMPTY_DRAFT);

  const update = (change: (current: CheckInDraft) => Partial<CheckInDraft>) => {
    setStoredDraft((stored) => {
      const current = stored.contextKey === contextKey ? stored : EMPTY_DRAFT;
      return { ...current, ...change(current), contextKey };
    });
  };

  const toggleStudent = (attendance: Attendance, studentId: string) => {
    const other = attendance === 'present' ? 'absent' : 'present';

    update((current) => ({
      [attendance]: current[attendance].includes(studentId)
        ? current[attendance].filter((id) => id !== studentId)
        : [...current[attendance], studentId],
      [other]: current[other].filter((id) => id !== studentId),
    }));
  };

  const toggleAll = (attendance: Attendance, studentIds: string[]) => {
    update(({ filledList }) => {
      const isClearing = filledList === attendance;
      return {
        present: [],
        absent: [],
        [attendance]: isClearing ? [] : studentIds,
        filledList: isClearing ? null : attendance,
      };
    });
  };

  return {
    draft: storedDraft.contextKey === contextKey ? storedDraft : EMPTY_DRAFT,
    toggleStudent,
    toggleAll,
    /** Keeps the note, which is not a status. */
    clearStatuses: () => update(() => ({ present: [], absent: [], filledList: null })),
    changeNote: (note: string) => update(() => ({ note })),
    /** Leaves a draft alone that was started for another context in the meantime. */
    discard: () => setStoredDraft((stored) => (stored.contextKey === contextKey ? EMPTY_DRAFT : stored)),
  };
};
