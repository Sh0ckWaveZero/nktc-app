'use client';

import { useMay } from '@/hooks/useMay';
import PageHeader from '@/@core/components/page-header';
import React, { useContext, useMemo, useRef, useState } from 'react';
import { Button, Grid } from '@mui/material';
import { toast } from 'react-toastify';
import { shallow } from 'zustand/shallow';
import ConfirmDialog, { type ConfirmDialogOptions } from '@/@core/components/dialogs/ConfirmDialog';
import { useAuth } from '@/hooks/useAuth';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import { badnessIndividualStore } from '@/store/index';
import TimelineBadness from '@/views/apps/student/view/TimelineBadness';
import type { BadnessDetail, RankedBadnessRow } from './badness-summary.utils';
import { getScoreSummaryColumns } from '../../components/score-summary-columns';
import DeleteBadnessDialog from './components/DeleteBadnessDialog';
import { useBadnessSummary } from './hooks/useBadnessSummary';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { AccountGroup, AlertCircle, ClipboardCheckOutline } from '@/@core/components/icon/lucide';
import Dialog from '@mui/material/Dialog';

const RESET_CONFIRM_OPTIONS: ConfirmDialogOptions = {
  title: 'ยืนยันการรีเซตข้อมูลความประพฤติทั้งหมด',
  message: 'ระบบจะล้างบันทึกความประพฤติทั้งหมดในหน้าสรุปนี้ และไม่สามารถกู้คืนข้อมูลที่ลบไปแล้วได้',
  severity: 'warning',
  confirmText: 'รีเซตทั้งหมด',
  cancelText: 'ยกเลิก',
  showWarning: true,
  warningMessage: 'การดำเนินการนี้จะลบข้อมูลบันทึกความประพฤติทั้งหมดทั้งระบบ ไม่ใช่เฉพาะรายการในหน้าปัจจุบัน',
};

const BadnessSummaryReportPage = () => {
  // ** Hooks
  const { user }: any = useAuth();
  const ability = useContext(AbilityContext);
  const mayDelete = useMay('badness.delete');
  const mayManageAll = useMay('badness.all');
  const mayReset = mayDelete && mayManageAll;

  const { deleteBadnessIndividualById, resetAllBadnessRecords }: any = badnessIndividualStore(
    (state: any) => ({
      deleteBadnessIndividualById: state.deleteBadnessIndividualById,
      resetAllBadnessRecords: state.resetAllBadnessRecords,
    }),
    shallow,
  );

  const { rows, total, recordCount, maxScore, loading, paginationModel, setPaginationModel, refresh } =
    useBadnessSummary();
  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState<BadnessDetail[]>([]);
  const [studentLabel, setStudentLabel] = useState('');
  const [openConfirm, setOpenConfirm] = useState(false);
  const [openResetConfirm, setOpenResetConfirm] = useState(false);
  const [isResettingAll, setIsResettingAll] = useState(false);
  const badnessIdRef = useRef('');

  const handleClose = () => {
    setOpen(false);
  };

  const onDeletedBadness = (id: string): void => {
    handleClose();
    setOpenConfirm(true);
    badnessIdRef.current = id;
  };

  const handleCloseConfirm = () => {
    setOpenConfirm(false);
  };

  const handleOpenResetConfirm = () => {
    if (!mayReset) {
      return;
    }

    setOpenResetConfirm(true);
  };

  const handleCloseResetConfirm = () => {
    if (!isResettingAll) {
      setOpenResetConfirm(false);
    }
  };

  const handleConfirm = () => {
    const toastId = toast.info('กำลังบันทึกลบข้อมูลความประพฤติ...', {
      autoClose: false,
      hideProgressBar: true,
    });
    deleteBadnessIndividualById(badnessIdRef.current).then((res: any) => {
      if (res?.status === 204) {
        refresh();
        toast.dismiss(toastId);
        toast.success('ลบข้อมูลความประพฤติสำเร็จ');
      } else {
        toast.dismiss(toastId);
        toast.error(res?.response?.data.error || 'เกิดข้อผิดพลาด');
      }
    });
    setOpenConfirm(false);
  };

  const handleResetAllConfirm = async () => {
    setIsResettingAll(true);

    const toastId = toast.info('กำลังรีเซตข้อมูลความประพฤติทั้งหมด...', {
      autoClose: false,
      hideProgressBar: true,
    });

    try {
      const res = await resetAllBadnessRecords();

      if (res?.status === 200) {
        refresh();
        toast.dismiss(toastId);
        toast.success(`รีเซตข้อมูลความประพฤติทั้งหมดสำเร็จ (${res.data?.deleted ?? 0} รายการ)`);
        setOpenResetConfirm(false);
      } else {
        toast.dismiss(toastId);
        toast.error(res?.response?.data?.error || 'เกิดข้อผิดพลาด');
      }
    } catch (error: any) {
      toast.dismiss(toastId);
      toast.error(error?.response?.data?.error || error?.message || 'เกิดข้อผิดพลาด');
    } finally {
      setIsResettingAll(false);
    }
  };

  const columns = useMemo(
    () =>
      getScoreSummaryColumns<RankedBadnessRow>({
        idPrefix: 'badness-summary',
        tone: 'error',
        toItem: (row) => ({
          id: row.id,
          rank: row.runningNumber,
          studentCode: row.studentId,
          fullName: row.firstName,
          classroomName: row.name,
          recordCount: row.info.length,
          score: row.badnessScore,
        }),
        onOpenDetail: (row) => {
          setInfo(row.info);
          setStudentLabel([row.firstName, row.name].filter(Boolean).join(' '));
          setOpen(true);
        },
      }),
    [],
  );

  return (
    ability?.can('read', 'student-badness-summary-report') && (
      <React.Fragment>
        <Grid container spacing={{ xs: 4, md: 6 }}>
          <Grid size={12}>
            <PageHeader
              icon={<AlertCircle />}
              color='error'
              title='สรุปคะแนนความประพฤติ'
              isLoading={loading && total === 0}
              stats={
                loading || total > 0
                  ? [
                      { label: 'นักเรียนที่มีบันทึก', value: total, icon: <AccountGroup />, color: 'primary' },
                      { label: 'บันทึกทั้งหมด', value: recordCount, icon: <ClipboardCheckOutline />, color: 'info' },
                      { label: 'คะแนนรวมสูงสุด', value: maxScore, icon: <AlertCircle />, color: 'error' },
                    ]
                  : []
              }
              actions={
                mayReset && (
                  <Button
                    id='reset-all-badness-summary-button'
                    variant='outlined'
                    color='error'
                    size='small'
                    disabled={isResettingAll || total === 0}
                    onClick={handleOpenResetConfirm}
                  >
                    รีเซตข้อมูลความประพฤติทั้งหมด
                  </Button>
                )
              }
            />
          </Grid>
          <Grid size={12}>
            <AppDataGrid
              fillHeight
              columns={columns}
              rows={rows}
              loading={loading}
              paginationMode='server'
              paginationModel={paginationModel}
              pageSizeOptions={[10, 20, 50, 100]}
              onPaginationModelChange={setPaginationModel}
              rowCount={total}
            />
          </Grid>
        </Grid>
        <Dialog id='badness-timeline' fullWidth maxWidth='xs' open={open} onClose={handleClose}>
          <TimelineBadness
            info={info}
            user={user}
            studentLabel={studentLabel}
            onDeleted={onDeletedBadness}
            onClose={handleClose}
          />
        </Dialog>
        <DeleteBadnessDialog open={openConfirm} onClose={handleCloseConfirm} onConfirm={handleConfirm} />
        {mayReset && (
          <ConfirmDialog
            open={openResetConfirm}
            options={RESET_CONFIRM_OPTIONS}
            onClose={handleCloseResetConfirm}
            onConfirm={handleResetAllConfirm}
            isConfirming={isResettingAll}
          />
        )}
      </React.Fragment>
    )
  );
};

export default BadnessSummaryReportPage;
