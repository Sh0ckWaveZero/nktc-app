import { useCallback, useEffect, useMemo, useState } from 'react';
import type { GridPaginationModel } from '@mui/x-data-grid';
import { toast } from 'react-toastify';

import { badnessIndividualStore } from '@/store/index';

import { summarizeBadnessByStudent, type RankedBadnessRow } from '../badness-summary.utils';

interface SummaryRequest extends GridPaginationModel {
  refreshCount: number;
}

interface LoadedSummary {
  request: SummaryRequest | null;
  rows: RankedBadnessRow[];
  total: number;
  recordCount: number;
  maxScore: number;
}

const getErrorMessage = (error: unknown) => (error instanceof Error ? error.message : undefined);

/** Loads one page of the summary, keeping the previous page until the new one arrives. */
export const useBadnessSummary = () => {
  const summary = badnessIndividualStore((state) => state.summary);
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 10 });
  const [refreshCount, setRefreshCount] = useState(0);
  const [loaded, setLoaded] = useState<LoadedSummary>({
    request: null,
    rows: [],
    total: 0,
    recordCount: 0,
    maxScore: 0,
  });

  const { page, pageSize } = paginationModel;
  const request = useMemo<SummaryRequest>(() => ({ page, pageSize, refreshCount }), [page, pageSize, refreshCount]);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      const skip = request.page * request.pageSize;
      const take = request.pageSize;

      try {
        const response = await summary({ skip, take });
        if (ignore) return;
        // The store returns a failed request instead of throwing it.
        if (response instanceof Error) throw response;
        const records = response?.records ?? [];
        const students = summarizeBadnessByStudent(records);
        setLoaded({
          request,
          rows: students
            .slice(skip, skip + take)
            .map((student, index) => ({ ...student, runningNumber: skip + index + 1 })),
          total: students.length,
          recordCount: records.length,
          maxScore: students[0]?.badnessScore ?? 0,
        });
      } catch (error) {
        if (ignore) return;
        toast.error(getErrorMessage(error) ?? 'โหลดข้อมูลสรุปความประพฤติไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
        setLoaded((previous) => ({ ...previous, request }));
      }
    };

    void load();

    return () => {
      ignore = true;
    };
  }, [request, summary]);

  const refresh = useCallback(() => setRefreshCount((count) => count + 1), []);

  return {
    rows: loaded.rows,
    total: loaded.total,
    recordCount: loaded.recordCount,
    maxScore: loaded.maxScore,
    loading: loaded.request !== request,
    paginationModel,
    setPaginationModel,
    refresh,
  };
};
