'use client';

import PageHeader from '@/@core/components/page-header';
import {
  Card,
  Dialog,
  IconButton,
  styled,
  Button,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material';
import type { DataGridProps, GridPaginationModel, GridRowId } from '@mui/x-data-grid';
import { useQueryClient } from '@tanstack/react-query';
import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import CustomNoRowsOverlay from '@/@core/components/check-in/CustomNoRowsOverlay';
import Grid from '@mui/material/Grid';
import { goodnessIndividualStore } from '@/store/index';
import { shallow } from 'zustand/shallow';
import { toast } from 'react-toastify';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import {
  useGoodnessSummary,
  type GoodnessSummaryParams,
  type GoodnessSummaryRecord,
  type GoodnessSummaryRow,
} from '@/hooks/queries/useGoodness';
import { queryKeys } from '@/libs/react-query/queryKeys';
import TimelineGoodness from '@/views/apps/student/view/TimelineGoodness';
import ConfirmDialog, { type ConfirmDialogOptions } from '@/@core/components/dialogs/ConfirmDialog';
import { getScoreSummaryColumns } from '../../components/score-summary-columns';
import GoodnessLeaders from './components/GoodnessLeaders';
import { getGoodnessFullName } from './goodness-summary.utils';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { Close as CloseIcon, Trophy } from '@/@core/components/icon/lucide';

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(2),
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1),
  },
}));

const DEFAULT_PAGE_SIZE = 10;
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
const EMPTY_SUMMARY_ROWS: GoodnessSummaryRow[] = [];

// ค่าคงที่ของ DataGrid ยกขึ้น module scope แทนการสร้างใหม่ทุก render
const DATA_GRID_SLOTS: NonNullable<DataGridProps['slots']> = { noRowsOverlay: CustomNoRowsOverlay };
const LEADER_COUNT = 3;

/** ใช้ studentKey เป็น id ของแถว ไม่ต้องให้ server ส่ง field id เพิ่ม */
const getRowId = (row: GoodnessSummaryRow): GridRowId => row.studentKey;
const getRowHeight = (): 'auto' => 'auto';

const GoodnessSummaryReportPage = () => {
  // ** Hooks
  const { user }: any = useAuth();
  const ability = useContext(AbilityContext);
  const { isAdmin } = useRole();

  const queryClient = useQueryClient();

  const { deleteGoodnessIndividualById, resetAllGoodnessRecords }: any = goodnessIndividualStore(
    (state: any) => ({
      deleteGoodnessIndividualById: state.deleteGoodnessIndividualById,
      resetAllGoodnessRecords: state.resetAllGoodnessRecords,
    }),
    shallow,
  );

  // ** Local State
  const [open, setOpen] = useState(false);
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 0,
    pageSize: DEFAULT_PAGE_SIZE,
  });
  const [info, setInfo] = useState<GoodnessSummaryRecord[]>([]);
  const [studentLabel, setStudentLabel] = useState('');
  const [openConfirm, setOpenConfirm] = useState(false);
  const [openResetConfirm, setOpenResetConfirm] = useState(false);
  const [isResettingAll, setIsResettingAll] = useState(false);
  const goodnessIdRef = useRef('');

  // ** Server State: รวมคะแนนและแบ่งหน้าฝั่ง server แล้ว cache รายหน้าด้วย React Query
  const summaryParams = useMemo<GoodnessSummaryParams>(
    () => ({ skip: paginationModel.page * paginationModel.pageSize, take: paginationModel.pageSize }),
    [paginationModel.page, paginationModel.pageSize],
  );
  // หน้าแรกใช้ cache เดียวกับตาราง จึงมีผู้นำอันดับให้แสดงทุกหน้าโดยไม่ยิง request เพิ่ม
  const { data: firstPage } = useGoodnessSummary({ skip: 0, take: paginationModel.pageSize });
  const { data, isFetching, error } = useGoodnessSummary(summaryParams);
  const total = data?.total ?? 0;
  const leaders = firstPage?.rows.slice(0, LEADER_COUNT) ?? [];

  // เดิม error ถูกกลืนจนเห็นเป็นตารางว่างโดยไม่มีสัญญาณ
  useEffect(() => {
    if (error) {
      toast.error('โหลดข้อมูลสรุปความดีไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
    }
  }, [error]);

  const invalidateSummary = useCallback(
    () => queryClient.invalidateQueries({ queryKey: queryKeys.goodness.all }),
    [queryClient],
  );

  const handleClickOpen = useCallback((row: GoodnessSummaryRow) => {
    setOpen(true);
    setInfo(row.records);
    setStudentLabel([getGoodnessFullName(row), row.classroomName].filter(Boolean).join(' · '));
  }, []);

  const handleClose = () => {
    setOpen(false);
  };

  const onDeletedGoodness = (id: string): void => {
    handleClose();
    setOpenConfirm(true);
    goodnessIdRef.current = id;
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
    const toastId = toast.info('กำลังบันทึกลบข้อมูลความดี...', {
      autoClose: false,
      hideProgressBar: true,
    });
    deleteGoodnessIndividualById(goodnessIdRef.current).then((res: any) => {
      if (res?.status === 204) {
        invalidateSummary();
        toast.dismiss(toastId);
        toast.success('ลบข้อมูลความดีสำเร็จ');
      } else {
        toast.dismiss(toastId);
        toast.error(res?.response?.data.error || 'เกิดข้อผิดพลาด');
      }
    });
    setOpenConfirm(false);
  };

  const handleResetAllConfirm = async () => {
    setIsResettingAll(true);

    const toastId = toast.info('กำลังรีเซตข้อมูลความดีทั้งหมด...', {
      autoClose: false,
      hideProgressBar: true,
    });

    try {
      const res = await resetAllGoodnessRecords();

      if (res?.status === 200) {
        invalidateSummary();
        toast.dismiss(toastId);
        toast.success(`รีเซตข้อมูลความดีทั้งหมดสำเร็จ (${res.data?.deleted ?? 0} รายการ)`);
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

  const resetConfirmOptions = useMemo<ConfirmDialogOptions>(
    () => ({
      title: 'ยืนยันการรีเซตข้อมูลความดีทั้งหมด',
      message: 'ระบบจะล้างบันทึกความดีทั้งหมดในหน้าสรุปนี้ และไม่สามารถกู้คืนข้อมูลที่ลบไปแล้วได้',
      severity: 'warning',
      confirmText: 'รีเซตทั้งหมด',
      cancelText: 'ยกเลิก',
      showWarning: true,
      warningMessage: 'การดำเนินการนี้จะลบข้อมูลบันทึกความดีทั้งหมดทั้งระบบ ไม่ใช่เฉพาะรายการในหน้าปัจจุบัน',
    }),
    [],
  );

  const columns = useMemo(
    () =>
      getScoreSummaryColumns<GoodnessSummaryRow>({
        idPrefix: 'goodness-summary',
        tone: 'success',
        toItem: (row) => ({
          id: row.studentKey,
          rank: row.runningNumber,
          studentCode: row.studentCode,
          fullName: getGoodnessFullName(row),
          classroomName: row.classroomName,
          recordCount: row.records.length,
          score: row.goodnessScore,
        }),
        onOpenDetail: handleClickOpen,
      }),
    [handleClickOpen],
  );

  return (
    ability?.can('read', 'student-goodness-summary-report') && (
      <React.Fragment>
        <Grid container spacing={{ xs: 4, md: 6 }}>
          <Grid size={12}>
            <PageHeader
              icon={<Trophy />}
              color='success'
              title='ลำดับคะแนนความดี'
              facts={[total > 0 && `นักเรียนที่มีบันทึกความดี ${total.toLocaleString('th-TH')} คน`]}
              actions={
                isAdmin && (
                  <Button
                    id='reset-all-goodness-summary-button'
                    variant='outlined'
                    color='error'
                    size='small'
                    disabled={isResettingAll || total === 0}
                    onClick={handleOpenResetConfirm}
                  >
                    รีเซตข้อมูลความดีทั้งหมด
                  </Button>
                )
              }
            />
          </Grid>
          {leaders.length > 0 && (
            <Grid size={12}>
              <GoodnessLeaders leaders={leaders} />
            </Grid>
          )}
          <Grid size={12}>
            <AppDataGrid
              columns={columns}
              rows={data?.rows ?? EMPTY_SUMMARY_ROWS}
              getRowId={getRowId}
              loading={isFetching}
              slots={DATA_GRID_SLOTS}
              paginationMode='server'
              paginationModel={paginationModel}
              pageSizeOptions={PAGE_SIZE_OPTIONS}
              onPaginationModelChange={setPaginationModel}
              rowCount={total}
              getRowHeight={getRowHeight}
              card={{ leading: 'rank', subtitle: ['classroomName'], trailing: 'score' }}
            />
          </Grid>
        </Grid>
        <BootstrapDialog
          fullWidth
          maxWidth='xs'
          onClose={handleClose}
          slotProps={{ paper: { 'aria-label': 'บันทึกความดี' } }}
          open={open}
        >
          {handleClose ? (
            <IconButton
              aria-label='close'
              onClick={handleClose}
              sx={{
                position: 'absolute',
                right: 8,
                top: 8,
                color: (theme) => theme.palette.grey[500],
              }}
            >
              <CloseIcon />
            </IconButton>
          ) : null}
          <TimelineGoodness info={info} user={user} studentLabel={studentLabel} onDeleted={onDeletedGoodness} />
        </BootstrapDialog>
        <BootstrapDialog
          fullWidth
          maxWidth='xs'
          onClose={handleCloseConfirm}
          aria-labelledby='alert-dialog-title-goodness'
          open={openConfirm}
        >
          {handleCloseConfirm ? (
            <IconButton
              aria-label='close'
              onClick={handleCloseConfirm}
              sx={{
                position: 'absolute',
                right: 8,
                top: 8,
                color: (theme) => theme.palette.grey[500],
              }}
            >
              <CloseIcon />
            </IconButton>
          ) : null}
          <DialogTitle id='alert-dialog-title-goodness'>ยืนยันการลบบันทึกความดี</DialogTitle>
          <DialogContent>
            <DialogContentText
              id='alert-delete-goodness'
              sx={{
                p: 5,
              }}
            >
              {`คุณต้องการลบข้อมูลการบันทึกความดีนี้ ใช่หรือไม่?`}
            </DialogContentText>
          </DialogContent>
          <DialogActions className='dialog-goodness-dense'>
            <Button id='delete-goodness-record-cancel-button' color='secondary' onClick={handleCloseConfirm}>
              ยกเลิก
            </Button>
            <Button
              id='delete-goodness-record-confirm-button'
              variant='contained'
              color='error'
              onClick={handleConfirm}
            >
              ลบบันทึก
            </Button>
          </DialogActions>
        </BootstrapDialog>
        {isAdmin && (
          <ConfirmDialog
            open={openResetConfirm}
            options={resetConfirmOptions}
            onClose={handleCloseResetConfirm}
            onConfirm={handleResetAllConfirm}
            isConfirming={isResettingAll}
          />
        )}
      </React.Fragment>
    )
  );
};

export default GoodnessSummaryReportPage;
