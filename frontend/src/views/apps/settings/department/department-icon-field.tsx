import { useState, type ChangeEvent } from 'react';
import { Button, Stack, Typography } from '@mui/material';
import { ImagePlus } from 'lucide-react';
import { useController, useWatch, type Control } from 'react-hook-form';

import type { DepartmentFormValues } from './DepartmentFormDialog';
import DepartmentIcon from '@/components/department-icon';

const ICON_SIZE = 96;
const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = ['image/png', 'image/jpeg', 'image/webp'];

interface DepartmentIconFieldProps {
  control: Control<DepartmentFormValues>;
  disabled: boolean;
  onProcessing: (busy: boolean) => void;
}

const DepartmentIconField = ({ control, disabled, onProcessing }: DepartmentIconFieldProps) => {
  const { field } = useController({ control, name: 'icon' });
  const name = useWatch({ control, name: 'name' });
  const [error, setError] = useState('');
  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!TYPES.includes(file.type) || file.size > MAX_BYTES) {
      setError('เลือกรูป PNG, JPG หรือ WebP ขนาดไม่เกิน 2 MB');
      return;
    }
    onProcessing(true);
    setError('');
    try {
      const bitmap = await window.createImageBitmap(file);
      try {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = ICON_SIZE;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Canvas unavailable');
        const scale = ICON_SIZE / Math.max(bitmap.width, bitmap.height);
        const width = bitmap.width * scale;
        const height = bitmap.height * scale;
        context.drawImage(bitmap, (ICON_SIZE - width) / 2, (ICON_SIZE - height) / 2, width, height);
        field.onChange(canvas.toDataURL('image/png'));
      } finally {
        bitmap.close();
      }
    } catch {
      setError('อ่านรูปไม่ได้ กรุณาเลือกไฟล์อื่น');
    } finally {
      onProcessing(false);
    }
  };
  return (
    <Stack direction='row' spacing={3} sx={{ alignItems: 'center' }}>
      <DepartmentIcon name={name} icon={field.value} size={56} />
      <Stack spacing={1}>
        <Typography variant='subtitle2'>ไอคอนแผนก (ไม่บังคับ)</Typography>
        <Typography variant='caption' color='text.secondary'>
          PNG, JPG หรือ WebP ไม่เกิน 2 MB แนะนำรูปจัตุรัส 96 × 96 พิกเซล
        </Typography>
        <Stack direction='row' sx={{ flexWrap: 'wrap', gap: 1 }}>
          <Button
            component='label'
            variant='outlined'
            size='small'
            disabled={disabled}
            startIcon={<ImagePlus size={16} />}
          >
            {field.value ? 'เปลี่ยนรูป' : 'แนบรูป'}
            <input hidden type='file' accept={TYPES.join(',')} disabled={disabled} onChange={handleFile} />
          </Button>
          {field.value && (
            <Button
              size='small'
              disabled={disabled}
              onClick={() => {
                field.onChange(null);
                setError('');
              }}
            >
              ใช้ไอคอนอัตโนมัติ
            </Button>
          )}
        </Stack>
        {error && (
          <Typography role='alert' variant='caption' color='error'>
            {error}
          </Typography>
        )}
      </Stack>
    </Stack>
  );
};

export default DepartmentIconField;
