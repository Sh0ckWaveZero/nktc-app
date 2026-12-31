'use client';

import { useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, Stack, Typography } from '@mui/material';

import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ignoreBackdropClose } from '@/@core/components/dialogs/preventDismissClose';
import { AppTextField } from '@/@core/components/form';
import { Check } from '@/@core/components/icon/lucide';

interface ActivateAcademicYearDialogProps {
  academicYear: number;
  activeAcademicYear: number;
  isSaving: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

const ActivateAcademicYearDialog = ({
  academicYear,
  activeAcademicYear,
  isSaving,
  onClose,
  onConfirm,
}: ActivateAcademicYearDialogProps) => {
  const [confirmation, setConfirmation] = useState('');

  return (
    <Dialog id='activate-academic-year-dialog' open fullWidth maxWidth='xs' onClose={isSaving ? undefined : ignoreBackdropClose(onClose)}>
      <AppDialogTitle
        title={`เปิดใช้ปีการศึกษา ${academicYear}`}
        description={`ผู้ใช้ทุกคนจะเปลี่ยนจากปี ${activeAcademicYear} เป็นปี ${academicYear} ทันที`}
        onClose={onClose}
        closeId='close-activate-academic-year'
        isCloseDisabled={isSaving}
      />
      <DialogContent>
        <Stack sx={{ gap: 4 }}>
          <Stack component='ul' sx={{ m: 0, pl: 5, gap: 1 }}>
            <Typography component='li' variant='body2'>
              รายชื่อนักเรียน ครู แผนก สาขา และห้องเรียนใช้ชุดเดิมต่อ
            </Typography>
            <Typography component='li' variant='body2'>
              การเช็คชื่อ กิจกรรม เยี่ยมบ้าน และคะแนนเริ่มบันทึกใหม่ในปี {academicYear}
            </Typography>
            <Typography component='li' variant='body2'>
              ข้อมูลปี {activeAcademicYear} ยังอยู่ครบ เปิดดูย้อนหลังได้แต่แก้ไขไม่ได้
            </Typography>
          </Stack>
          <AppTextField
            id='confirm-academic-year'
            autoFocus
            label={`พิมพ์ ${academicYear} เพื่อยืนยัน`}
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            disabled={isSaving}
            slotProps={{ htmlInput: { inputMode: 'numeric' } }}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button
          id='cancel-activate-academic-year'
          variant='outlined'
          color='inherit'
          onClick={onClose}
          disabled={isSaving}
        >
          ยกเลิก
        </Button>
        <Button
          id='activate-academic-year'
          variant='contained'
          startIcon={<Check />}
          disabled={isSaving || confirmation.trim() !== String(academicYear)}
          onClick={() => void onConfirm()}
        >
          {isSaving ? 'กำลังเปิดใช้...' : `เปิดใช้ปี ${academicYear}`}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ActivateAcademicYearDialog;
