import { useCallback, useEffect, useMemo, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';

import { useClassrooms } from '@/hooks/queries';
import { useGoodnessSearch } from '@/hooks/queries/useGoodness';
import { queryKeys } from '@/libs/react-query/queryKeys';
import { authConfig } from '@/configs/auth';
import httpClient from '@/@core/utils/http';
import { use } from 'react';

// Form schema
const searchFormSchema = z.object({
  classroom: z.any().nullable().optional(),
  goodDate: z.any().nullable().optional(),
});

type SearchFormData = z.infer<typeof searchFormSchema>;

export const useGoodnessReport = () => {
  const queryClient = useQueryClient();
  const [isPending, startTransition] = useTransition();

  // Form management
  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<SearchFormData>({
    resolver: zodResolver(searchFormSchema),
    defaultValues: {
      classroom: null,
      goodDate: null,
    },
  });

  // Local State
  const [searchParams, setSearchParams] = useState<any>(null);
  const [currentStudents, setCurrentStudents] = useState<any[]>([]);
  const [pageSize, setPageSize] = useState<number>(10);
  const [inputValue, setInputValue] = useState<string>('');
  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState<any>(null);

  // React Query hooks - Get all classrooms
  const { data: classrooms = [], isLoading: classroomLoading, error: classroomError } = useClassrooms();

  // Create a Promise for goodness search
  const goodnessSearchPromise = useMemo(() => {
    if (!searchParams) {
      return Promise.resolve({ data: [], total: 0 });
    }

    return queryClient.fetchQuery({
      queryKey: queryKeys.goodness.list(searchParams),
      queryFn: async () => {
        const { data } = await httpClient.post(`${authConfig.goodnessIndividualEndpoint}/search`, searchParams);

        // Handle different response formats
        if (!data || typeof data !== 'object') {
          return { data: [], total: 0 };
        }

        if ('success' in data && 'data' in data && data.data && typeof data.data === 'object') {
          if ('data' in data.data && Array.isArray(data.data.data)) {
            return {
              data: data.data.data,
              total: data.data.total || data.data.data.length,
            };
          }
          if (Array.isArray(data.data)) {
            return {
              data: data.data,
              total: data.data.length,
            };
          }
        }

        if ('data' in data && Array.isArray(data.data)) {
          return {
            data: data.data,
            total: data.total || data.data.length,
          };
        }

        if (Array.isArray(data)) {
          return {
            data,
            total: data.length,
          };
        }

        return { data: [], total: 0 };
      },
    });
  }, [searchParams, queryClient]);

  // Use `use` hook to read the Promise
  const goodnessSearchDataFromUse = use(goodnessSearchPromise);

  // Fallback: Manual search trigger for goodness records
  const {
    data: goodnessSearchDataFallback,
    isLoading: loadingGoodnessSearch,
    error: goodnessSearchError,
  } = useGoodnessSearch(searchParams || undefined, {
    enabled: !!searchParams,
  });

  // Use data from `use` hook if available, otherwise fallback to React Query hook
  const finalGoodnessSearchData = goodnessSearchDataFromUse || goodnessSearchDataFallback;

  // Show error toast if queries fail
  useEffect(() => {
    if (classroomError) {
      toast.error('เกิดข้อผิดพลาดในการโหลดห้องเรียน');
    }
  }, [classroomError]);

  // Log validation errors for debugging if any
  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      console.error('Form validation errors:', errors);
      toast.error('ข้อมูลที่กรอกไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
    }
  }, [errors]);

  // Update currentStudents when search data changes
  useEffect(() => {
    if (finalGoodnessSearchData) {
      const responseData = finalGoodnessSearchData?.data;

      if (Array.isArray(responseData)) {
        setCurrentStudents(responseData);
      } else {
        if (Array.isArray(finalGoodnessSearchData)) {
          setCurrentStudents(finalGoodnessSearchData);
        } else {
          setCurrentStudents([]);
        }
      }
    } else if (searchParams === null) {
      setCurrentStudents([]);
    }
  }, [finalGoodnessSearchData, searchParams]);

  // Handle search error
  useEffect(() => {
    if (goodnessSearchError) {
      const errorMessage =
        (goodnessSearchError as any)?.response?.data?.message ||
        (goodnessSearchError as any)?.message ||
        'เกิดข้อผิดพลาดในการค้นหา';
      toast.error(errorMessage);
    }
  }, [goodnessSearchError]);

  // Form submit handler
  const onSubmit = useCallback(
    (data: SearchFormData) => {
      const requestBody: any = {};

      const typedText = inputValue.trim();
      if (typedText) {
        // ตัวเลขล้วนคือรหัสนักเรียน
        if (/^\d+$/.test(typedText)) requestBody.studentId = typedText;
        else requestBody.fullName = typedText;
      }

      // Add classroomId if selected
      if (data.classroom?.id) {
        requestBody.classroomId = data.classroom.id;
      }

      // Convert Date to ISO string if Date object
      if (data.goodDate) {
        if (data.goodDate instanceof Date) {
          const dateStr = data.goodDate.toISOString().split('T')[0];
          requestBody.goodDate = dateStr;
        }
      }

      // Only make request if at least one filter is provided
      if (Object.keys(requestBody).length === 0) {
        toast.error('กรุณาเลือกเงื่อนไขการค้นหาอย่างน้อย 1 ข้อ');
        return;
      }

      startTransition(() => {
        setSearchParams(requestBody);

        if (searchParams) {
          queryClient.invalidateQueries({
            queryKey: queryKeys.goodness.list(requestBody),
          });
        }
      });
    },
    [inputValue, searchParams, queryClient, startTransition],
  );

  const onClear = useCallback(() => {
    setCurrentStudents([]);
    setInfo(null);
    setSearchParams(null);
    setInputValue('');
    reset();
  }, [reset]);

  const handleClickOpen = (info: any) => {
    setOpen(true);
    setInfo(info);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleSearchClick = useCallback(() => {
    handleSubmit(onSubmit)();
  }, [handleSubmit, onSubmit]);

  const handleClearClick = useCallback(() => {
    onClear();
  }, [onClear]);

  return {
    // Form
    control,
    watch,
    errors,

    // Data
    classrooms,
    classroomLoading,
    currentStudents,
    loadingGoodnessSearch,

    // State
    isPending,
    pageSize,
    setPageSize,
    inputValue,
    open,
    info,

    // Handlers
    handleClickOpen,
    handleClose,
    setInputValue,
    handleSearchClick,
    handleClearClick,
  };
};
