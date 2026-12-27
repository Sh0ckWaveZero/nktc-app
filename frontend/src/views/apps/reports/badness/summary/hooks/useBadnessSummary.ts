import { useCallback, useEffect, useMemo, useState } from 'react';
import type { GridPaginationModel } from '@mui/x-data-grid';
import { toast } from 'react-toastify';

import { badnessIndividualStore } from '@/store/index';

import { summarizeBadnessByStudent, type BadnessSummaryRow } from '../badness-summary.utils';

interface SummaryRequest extends GridPaginationModel {
  refreshCount: number;
}

interface LoadedSummary {
  request: SummaryRequest | null;
  rows: (BadnessSummaryRow & { runningNumber: number })[];
  total: number;
}

const getErrorMessage = (error: unknown) => (error instanceof Error ? error.message : undefined);

/** Loads one page of the summary, keeping the previous page until the new one arrives. */
export const useBadnessSummary = () => {
  const summary = badnessIndividualStore((state) => state.summary);
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 10 });
  const [refreshCount, setRefreshCount] = useState(0);
  const [loaded, setLoaded] = useState<LoadedSummary>({ request: null, rows: [], total: 0 });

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
        const students = summarizeBadnessByStudent(response?.records ?? []);
        setLoaded({
          request,
          rows: students
            .slice(skip, skip + take)
            .map((student, index) => ({ ...student, runningNumber: skip + index + 1 })),
          total: students.length,
        });
      } catch (error) {
        if (ignore) return;
        toast.error(getErrorMessage(error));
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
    loading: loaded.request !== request,
    paginationModel,
    setPaginationModel,
    refresh,
  };
};
