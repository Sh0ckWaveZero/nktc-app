import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';
import type { SdqAssessmentRecord } from '@/views/apps/visit/sdq/sdq-scoring';

/** Stored in the order they were made, latest last. */
export const getSdqRecords = (row: TeacherVisitStudentRow | null): SdqAssessmentRecord[] => {
  const records = (row?.visitDetail as Record<string, unknown> | null | undefined)?.sdqAssessments;
  return Array.isArray(records) ? (records as SdqAssessmentRecord[]) : [];
};
