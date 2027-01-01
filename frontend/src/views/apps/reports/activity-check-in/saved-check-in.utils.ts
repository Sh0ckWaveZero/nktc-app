import { toApiDate } from '@/utils/datetime';

interface ActivityCheckInRecord {
  checkInDate?: string | null;
  classroomId?: string;
  activityType?: string | null;
  present?: string[] | null;
  absent?: string[] | null;
  note?: string | null;
}

type ActivityCheckInResponse = (ActivityCheckInRecord & { data?: ActivityCheckInRecord | null }) | null | undefined;

interface CheckInContext {
  classroomId: string | undefined;
  checkInDate: string;
  activityType: string;
}

/**
 * The saved attendance for `context`, or null when there is none.
 * The query keeps its previous answer while loading, so a record of another context is ignored.
 */
export const getSavedCheckIn = (response: ActivityCheckInResponse, context: CheckInContext) => {
  const record = response?.data ?? response;
  if (!record?.checkInDate) return null;

  const isSameContext =
    toApiDate(record.checkInDate) === context.checkInDate &&
    record.classroomId === context.classroomId &&
    (record.activityType ?? 'CLUB') === context.activityType;
  if (!isSameContext) return null;

  const present = Array.isArray(record.present) ? record.present : [];
  const absent = Array.isArray(record.absent) ? record.absent : [];
  if (present.length + absent.length === 0) return null;

  return { present, absent, note: record.note ?? '' };
};
