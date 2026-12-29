'use client';

import { memo, useState } from 'react';
import ThaiDatePicker from '@/@core/components/mui/date-picker-thai';
import { Button, Dialog, DialogActions, DialogContent, Typography } from '@mui/material';
import AppDialogTitle from './AppDialogTitle';
import { RiGraduationCapLine } from '@/@core/components/icon/lucide';

interface GenericGraduationDialogProps {
  open: boolean;
  title: string;
  entityName: string;
  isGraduating: boolean;
  onClose: () => void;
  onConfirm: (graduationDate: Date) => void;
}

const GenericGraduationDialog = memo(
  ({ open, title, entityName, isGraduating, onClose, onConfirm }: GenericGraduationDialogProps) => {
    const [graduationDate, setGraduationDate] = useState<Date | null>(new Date());

    return (
      <Dialog
        open={open}
        maxWidth='xs'
        fullWidth
        onClose={(_, reason) => {
          if (reason !== 'backdropClick' && reason !== 'escapeKeyDown') onClose();
        }}
        aria-labelledby='graduation-dialog-title'
      >
        <AppDialogTitle
          id='graduation-dialog-title'
          title={title}
          description={
            <>
              {'บันทึกการจบการศึกษาของ '}
              <Typography component='span' sx={{ color: 'text.primary', fontWeight: 600 }}>
                {entityName}
              </Typography>
              {' ใช่หรือไม่?'}
            </>
          }
          onClose={onClose}
          closeId='graduation-dialog-close'
          isCloseDisabled={isGraduating}
        />
        <DialogContent>
          <ThaiDatePicker
            label='วันที่จบการศึกษา (พ.ศ.)'
            value={graduationDate}
            onChange={(date) => setGraduationDate(date)}
          />
        </DialogContent>
        <DialogActions>
          <Button
            variant='outlined'
            color='inherit'
            onClick={onClose}
            disabled={isGraduating}
            id='graduation-dialog-cancel'
          >
            ยกเลิก
          </Button>
          <Button
            startIcon={<RiGraduationCapLine />}
            variant='contained'
            color='success'
            disabled={!graduationDate || isGraduating}
            onClick={() => graduationDate && onConfirm(graduationDate)}
            id='graduation-dialog-confirm'
          >
            {isGraduating ? 'กำลังบันทึก...' : 'ยืนยัน'}
          </Button>
        </DialogActions>
      </Dialog>
    );
  },
);

GenericGraduationDialog.displayName = 'GenericGraduationDialog';

export default GenericGraduationDialog;
