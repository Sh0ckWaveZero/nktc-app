interface BadnessSummaryRecord {
  id: string;
  studentId: string;
  studentKey: string;
  badnessDetail?: string | null;
  badnessScore?: number | null;
  badDate?: string | null;
  image?: string | null;
  student?: {
    user?: { account?: { title?: string | null; firstName?: string | null; lastName?: string | null } | null } | null;
    classroom?: { name?: string | null } | null;
  } | null;
}

export type BadnessDetail = Pick<BadnessSummaryRecord, 'id' | 'badnessDetail' | 'badnessScore' | 'badDate' | 'image'>;

export interface BadnessSummaryRow {
  id: string;
  studentId: string;
  title: string;
  firstName: string;
  name: string;
  badnessScore: number;
  info: BadnessDetail[];
}

export type RankedBadnessRow = BadnessSummaryRow & { runningNumber: number };

/** One row per student with the summed score, highest score first. */
export const summarizeBadnessByStudent = (records: BadnessSummaryRecord[]): BadnessSummaryRow[] => {
  const rowsByStudentId: Record<string, BadnessSummaryRow> = {};

  for (const { id, studentId, studentKey, badnessDetail, badnessScore, badDate, image, student } of records) {
    if (!rowsByStudentId[studentId]) {
      const { title, firstName, lastName } = student?.user?.account ?? {};
      rowsByStudentId[studentId] = {
        id: studentKey,
        studentId,
        title: title ?? '',
        firstName: `${title ?? ''}${firstName ?? ''} ${lastName ?? ''}`.trim(),
        name: student?.classroom?.name ?? '',
        badnessScore: 0,
        info: [],
      };
    }
    rowsByStudentId[studentId].badnessScore += badnessScore ?? 0;
    rowsByStudentId[studentId].info.push({ id, badnessDetail, badnessScore, badDate, image });
  }

  return Object.values(rowsByStudentId).toSorted((left, right) => right.badnessScore - left.badnessScore);
};
