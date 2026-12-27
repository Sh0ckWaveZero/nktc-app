'use client';

import PageHeader from '@/@core/components/page-header';
import React, { useContext, useMemo, useRef, useState } from 'react';
import { Button, Card, CardHeader, Grid } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { toast } from 'react-toastify';
import { shallow } from 'zustand/shallow';
import CustomNoRowsOverlay from '@/@core/components/check-in/CustomNoRowsOverlay';
import ConfirmDialog, { type ConfirmDialogOptions } from '@/@core/components/dialogs/ConfirmDialog';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import { badnessIndividualStore } from '@/store/index';
import TimelineBadness from '@/views/apps/student/view/TimelineBadness';
import type { BadnessDetail } from './badness-summary.utils';
import BadnessDialog from './components/BadnessDialog';
import { getBadnessSummaryColumns } from './components/BadnessSummaryColumns';
import DeleteBadnessDialog from './components/DeleteBadnessDialog';
import { useBadnessSummary } from './hooks/useBadnessSummary';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { AlertCircle } from '@/@core/components/icon/lucide';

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
  const { isAdmin } = useRole();

  const { deleteBadnessIndividualById, resetAllBadnessRecords }: any = badnessIndividualStore(
    (state: any) => ({
      deleteBadnessIndividualById: state.deleteBadnessIndividualById,
      resetAllBadnessRecords: state.resetAllBadnessRecords,
    }),
    shallow,
  );

  const { rows, total, loading, paginationModel, setPaginationModel, refresh } = useBadnessSummary();
  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState<BadnessDetail[]>([]);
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
    if (!isAdmin) {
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
      getBadnessSummaryColumns((details) => {
        setInfo(details);
        setOpen(true);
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
              actions={
                isAdmin && (
                  <Button
                    id='reset-all-badness-summary-button'
                    variant='outlined'
                    color='error'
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
            <Card>
              <AppDataGrid
                columns={columns}
                rows={rows}
                disableColumnMenu
                loading={loading}
                slots={{
                  noRowsOverlay: CustomNoRowsOverlay,
                }}
                paginationMode='server'
                initialState={{
                  pagination: {
                    paginationModel: paginationModel,
                  },
                }}
                pageSizeOptions={[10, 20, 50, 100]}
                onPaginationModelChange={setPaginationModel}
                rowCount={total}
                getRowHeight={() => 'auto'}
                sx={{
                  '& .MuiDataGrid-row': {
                    '&:hover': {
                      backgroundColor: 'action.hover',
                    },
                    maxHeight: 'none !important',
                  },
                  '& .MuiDataGrid-cell': {
                    display: 'flex',
                    alignItems: 'center',
                    lineHeight: 'unset !important',
                    maxHeight: 'none !important',
                    overflow: 'visible',
                    whiteSpace: 'normal',
                    wordWrap: 'break-word',
                  },
                  '& .MuiDataGrid-renderingZone': {
                    maxHeight: 'none !important',
                  },
                }}
              />
            </Card>
          </Grid>
        </Grid>
        <BadnessDialog id='badness-timeline' open={open} label='บันทึกความประพฤติ' onClose={handleClose}>
          <TimelineBadness info={info} user={user} onDeleted={onDeletedBadness} />
        </BadnessDialog>
        <DeleteBadnessDialog open={openConfirm} onClose={handleCloseConfirm} onConfirm={handleConfirm} />
        {isAdmin && (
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
