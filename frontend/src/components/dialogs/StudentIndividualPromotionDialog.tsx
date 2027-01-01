'use client';

import { renderClassroomOption } from '@/components/department-options';
import { memo } from 'react';
import { Autocomplete, Button, Dialog, DialogActions, DialogContent, Typography } from '@mui/material';
import { AppTextField } from '@/@core/components/form';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ArrowUp } from '@/@core/components/icon/lucide';

interface ClassroomOption {
  id: string;
  name: string;
  classroomId?: string;
}

interface StudentData {
  user?: {
    account?: {
      title?: string;
      firstName?: string;
      lastName?: string;
    };
  };
  classroom?: {
    name?: string;
    id?: string;
  };
}

interface StudentIndividualPromotionDialogProps {
  open: boolean;
  student: StudentData | null;
  classrooms: ClassroomOption[];
  targetClassroom: ClassroomOption | null;
  isPromoting: boolean;
  onTargetChange: (value: ClassroomOption | null) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

const StudentIndividualPromotionDialog = memo(
  ({
    open,
    student,
    classrooms,
    targetClassroom,
    isPromoting,
    onTargetChange,
    onConfirm,
    onCancel,
  }: StudentIndividualPromotionDialogProps) => {
    const fullName = student
      ? `${student.user?.account?.title ?? ''}${student.user?.account?.firstName ?? ''} ${student.user?.account?.lastName ?? ''}`.trim()
      : '';
    const currentClassroom = student?.classroom?.name ?? '';

    return (
      <Dialog
        open={open}
        fullWidth
        maxWidth='xs'
        onClose={onCancel}
        aria-labelledby='individual-promotion-dialog-title'
      >
        <AppDialogTitle
          id='individual-promotion-dialog-title'
          title='เลื่อนชั้นนักเรียน'
          description={
            <>
              {'ย้าย '}
              <Typography component='span' sx={{ color: 'text.primary', fontWeight: 600 }}>
                {fullName}
              </Typography>
              {' จากห้อง '}
              <Typography component='span' sx={{ color: 'text.primary', fontWeight: 600 }}>
                {currentClassroom}
              </Typography>
              {' ไปยังห้องเรียนปลายทาง'}
            </>
          }
          onClose={onCancel}
          closeId='individual-promotion-dialog-close'
          isCloseDisabled={isPromoting}
        />
        <DialogContent>
          <Autocomplete
            id='individual-promote-target-classroom'
            options={classrooms.filter((c) => c.id !== student?.classroom?.id)}
            renderOption={renderClassroomOption}
            getOptionLabel={(option) => option?.name ?? option?.classroomId ?? ''}
            value={targetClassroom}
            onChange={(_, value) => onTargetChange(value)}
            disabled={isPromoting}
            renderInput={(params) => <AppTextField {...params} label='ห้องเรียนปลายทาง' placeholder='เลือกห้องเรียน...' />}
            isOptionEqualToValue={(option, value) => option?.id === value?.id}
            noOptionsText='ไม่พบห้องเรียน'
          />
        </DialogContent>
        <DialogActions>
          <Button
            variant='outlined'
            color='inherit'
            onClick={onCancel}
            disabled={isPromoting}
            id='individual-promotion-dialog-cancel'
          >
            ยกเลิก
          </Button>
          <Button
            startIcon={<ArrowUp />}
            variant='contained'
            color='primary'
            onClick={onConfirm}
            disabled={!targetClassroom || isPromoting}
            id='individual-promotion-dialog-confirm'
          >
            {isPromoting ? 'กำลังเลื่อนชั้น...' : 'เลื่อนชั้น'}
          </Button>
        </DialogActions>
      </Dialog>
    );
  },
);

StudentIndividualPromotionDialog.displayName = 'StudentIndividualPromotionDialog';

export default StudentIndividualPromotionDialog;
