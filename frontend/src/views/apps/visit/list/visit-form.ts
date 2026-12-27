import * as z from 'zod';
import type { TeacherVisitStudentRow, VisitDetailData, VisitPayload } from '@/hooks/queries/useVisits';
import { buildVisitMapPayload, getVisitDetailData, getVisitMapData } from '@/views/apps/visit/list/visit-map';

// A visit stores exactly three photo positions; empty ones are kept as ''
export const VISIT_IMAGE_SLOTS = [0, 1, 2] as const;

export const visitSchema = z.object({
  visitDate: z.date(),
  images: z.array(z.string()).refine((imgs) => imgs.filter(Boolean).length <= 3, {
    message: 'อัปโหลดได้สูงสุด 3 รูปเท่านั้น',
  }),
  mapInput: z.string(),
  mapPlaceLabel: z.string(),
  mapLandmark: z.string(),
  mapTravelNote: z.string(),
});

export type VisitFormValues = z.infer<typeof visitSchema>;

const toApiDate = (value: Date) => {
  const offsetDate = new Date(value.getTime() - value.getTimezoneOffset() * 60_000);
  return offsetDate.toISOString().slice(0, 10);
};

export const getInitialVisitFormValues = (row: TeacherVisitStudentRow | null): VisitFormValues => {
  const mapData = row ? getVisitMapData(row.visitDetail, row.visitMap) : null;

  return {
    visitDate: row?.visitDate ? new Date(row.visitDate) : new Date(),
    images: VISIT_IMAGE_SLOTS.map((slot) => row?.images?.[slot] ?? ''),
    mapInput: mapData?.googleMapsUrl ?? mapData?.coordinates ?? row?.visitMap ?? '',
    mapPlaceLabel: mapData?.placeLabel ?? '',
    mapLandmark: mapData?.landmark ?? '',
    mapTravelNote: mapData?.travelNote ?? '',
  };
};

/** Returns null when map details were entered without a readable link or coordinates. */
export const buildVisitPayload = (row: TeacherVisitStudentRow, data: VisitFormValues): VisitPayload | null => {
  const hasMapInfo = [data.mapInput, data.mapPlaceLabel, data.mapLandmark, data.mapTravelNote].some((value) =>
    value.trim(),
  );
  const mapResult = buildVisitMapPayload(data.mapInput, data.mapPlaceLabel, data.mapLandmark, data.mapTravelNote);
  if (hasMapInfo && !mapResult) return null;

  // SDQ results are saved through their own endpoint; sending this snapshot back could overwrite newer ones
  const {
    mapData: _removedMapData,
    sdqAssessments: _sdqAssessments,
    ...remainingVisitDetail
  } = getVisitDetailData(row.visitDetail);
  const visitDetail = mapResult
    ? ({ ...remainingVisitDetail, mapData: mapResult.mapData } as VisitDetailData)
    : Object.keys(remainingVisitDetail).length > 0
      ? (remainingVisitDetail as VisitDetailData)
      : null;

  return {
    studentKey: row.studentKey,
    studentId: row.studentId,
    classroomId: row.classroomId || '',
    visitDate: toApiDate(data.visitDate),
    images: data.images,
    visitMap: mapResult?.visitMap ?? null,
    visitDetail,
  };
};
