import { useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { toast } from 'react-toastify';
import { resizeImageToDataUrl } from '@/utils/resize-image';
import type { VisitFormValues } from '@/views/apps/visit/list/visit-form';
import { getErrorMessage } from '@/views/apps/visit/list/visit-format';

const RESIZE_TARGET = { width: 800, height: 600 } as const;

export const useVisitImages = ({ getValues, setValue }: UseFormReturn<VisitFormValues>) => {
  const [resizingSlots, setResizingSlots] = useState<ReadonlySet<number>>(new Set());

  const setImage = (slot: number, image: string) => {
    setValue('images', getValues('images').with(slot, image), { shouldValidate: true });
  };

  const addImage = async (file: File | undefined) => {
    if (!file) return;
    const slot = getValues('images').findIndex((image) => !image);
    if (slot === -1) return;
    if (!file.type.startsWith('image/')) {
      toast.error('กรุณาเลือกไฟล์รูปภาพเท่านั้น');
      return;
    }

    setResizingSlots((current) => new Set(current).add(slot));
    try {
      setImage(slot, await resizeImageToDataUrl(file, RESIZE_TARGET));
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setResizingSlots((current) => {
        const next = new Set(current);
        next.delete(slot);
        return next;
      });
    }
  };

  const removeImage = (slot: number) => setImage(slot, '');

  return { resizingSlots, addImage, removeImage };
};
