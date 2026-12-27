import { useState } from 'react';
import { toast } from 'react-toastify';

import type { ClassroomItem } from '@/hooks/queries/useClassrooms';
import { usePromotePreview, usePromoteStudents } from '@/hooks/queries/useStudents';

import { getErrorMessage } from '../../settings.utils';

/** Moves every student of one classroom to another. */
export const useClassroomPromotion = () => {
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState<ClassroomItem | null>(null);
  const [target, setTarget] = useState<ClassroomItem | null>(null);

  const { mutate: promoteStudents, isPending: isPromoting } = usePromoteStudents();
  const { data: preview, isFetching: isLoadingPreview } = usePromotePreview(source?.id ?? '');

  const handleOpen = () => {
    setSource(null);
    setTarget(null);
    setOpen(true);
  };

  const handleSourceChange = (value: ClassroomItem | null) => {
    setSource(value);
    if (target?.id === value?.id) setTarget(null);
  };

  const handleConfirm = () => {
    if (!source || !target) return;

    promoteStudents(
      { sourceClassroomId: source.id, targetClassroomId: target.id },
      {
        onSuccess: (result) => {
          toast.success(
            `เลื่อนชั้นสำเร็จ: ย้ายนักเรียน ${result.promoted} คน จาก "${result.sourceClassroom}" → "${result.targetClassroom}"`,
          );
          setOpen(false);
        },
        onError: (error) => {
          toast.error(getErrorMessage(error, 'ไม่สามารถเลื่อนชั้นได้'));
        },
      },
    );
  };

  return {
    open,
    source,
    target,
    preview,
    isLoadingPreview,
    isPromoting,
    setTarget,
    handleOpen,
    handleClose: () => setOpen(false),
    handleSourceChange,
    handleConfirm,
  };
};
