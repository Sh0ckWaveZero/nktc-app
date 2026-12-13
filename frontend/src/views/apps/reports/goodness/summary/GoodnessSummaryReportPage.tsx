'use client';

import {
  Avatar,
  Box,
  Card,
  CardHeader,
  Dialog,
  IconButton,
  Stack,
  Tooltip,
  styled,
  Button,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import type { DataGridProps, GridPaginationModel, GridRowId } from '@mui/x-data-grid';
import { useQueryClient } from '@tanstack/react-query';
import RestoreAlert from 'mdi-material-ui/RestoreAlert';
import Trophy from 'mdi-material-ui/Trophy';
import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { AbilityContext } from '@/layouts/components/acl/Can';
import CloseIcon from '@mui/icons-material/Close';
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
import { SectionBox } from '@/@core/components/filter-panel';
import { ToolButton, ToolButtonSlot } from '@/@core/components/toolbar';
import { alpha } from '@mui/material/styles';
import { useGoodnessSummaryColumns } from './components/GoodnessSummaryColumns';

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(2),
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1),
  },
}));

const TOOLBAR_RADIUS = 14;
const DEFAULT_PAGE_SIZE = 10;
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
const EMPTY_SUMMARY_ROWS: GoodnessSummaryRow[] = [];

// ค่าคงที่ของ DataGrid ยกขึ้น module scope แทนการสร้างใหม่ทุก render
const DATA_GRID_SLOTS: NonNullable<DataGridProps['slots']> = { noRowsOverlay: CustomNoRowsOverlay };
const DATA_GRID_SX = {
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
} as const;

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
  const [openConfirm, setOpenConfirm] = useState(false);
  const [openResetConfirm, setOpenResetConfirm] = useState(false);
  const [isResettingAll, setIsResettingAll] = useState(false);
  // id ของบันทึกที่จะลบถูกอ่านเฉพาะใน handler จึงเก็บใน ref เพื่อไม่ให้ render ใหม่โดยไม่จำเป็น
  const goodnessIdRef = useRef('');

  // ** Server State: รวมคะแนนและแบ่งหน้าฝั่ง server แล้ว cache รายหน้าด้วย React Query
  const summaryParams = useMemo<GoodnessSummaryParams>(
    () => ({ skip: paginationModel.page * paginationModel.pageSize, take: paginationModel.pageSize }),
    [paginationModel.page, paginationModel.pageSize],
  );
  const { data, isFetching, error } = useGoodnessSummary(summaryParams);
  const total = data?.total ?? 0;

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

  const handleClickOpen = useCallback((records: GoodnessSummaryRecord[]) => {
    setOpen(true);
    setInfo(records);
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

  const columns = useGoodnessSummaryColumns({ onOpenRecords: handleClickOpen });

  return (
    ability?.can('read', 'student-goodness-summary-report') && (
      <React.Fragment>
        <Grid container spacing={6}>
          <Grid size={12}>
            <Card>
              <CardHeader
                avatar={
                  <Avatar sx={{ color: 'primary.main' }} aria-label='recipe'>
                    <Trophy />
                  </Avatar>
                }
                sx={{ color: 'text.primary' }}
                title={`เรียงลำดับ คะแนนตามความดี`}
              />
              {isAdmin && (
                <Box sx={{ px: { xs: 3, sm: 4, lg: 5 }, pb: { xs: 3, sm: 4 } }}>
                  <SectionBox id='goodness-summary-toolbar-surface'>
                    <Stack direction='row' sx={{ justifyContent: 'flex-end' }}>
                      <Box
                        id='goodness-summary-tools-surface'
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'stretch',
                          overflow: 'hidden',
                          borderRadius: TOOLBAR_RADIUS,
                          bgcolor: (theme) =>
                            theme.palette.mode === 'dark'
                              ? alpha(theme.palette.background.paper, 0.04)
                              : alpha(theme.palette.background.paper, 0.98),
                          border: (theme) =>
                            `1px solid ${alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.24 : 0.18)}`,
                          boxShadow: (theme) =>
                            theme.palette.mode === 'dark'
                              ? `inset 0 1px 0 ${alpha(theme.palette.common.white, 0.04)}`
                              : `0 8px 20px ${alpha(theme.palette.primary.main, 0.06)}`,
                        }}
                      >
                        <Tooltip
                          title={
                            isResettingAll
                              ? 'กำลังรีเซตข้อมูลความดี...'
                              : total === 0
                                ? 'ไม่มีข้อมูลสำหรับรีเซต'
                                : 'รีเซตข้อมูลความดีทั้งหมด'
                          }
                        >
                          <ToolButtonSlot>
                            <ToolButton
                              id='reset-all-goodness-summary-button'
                              size='small'
                              disabled={isResettingAll || total === 0}
                              onClick={handleOpenResetConfirm}
                            >
                              <RestoreAlert sx={{ fontSize: 18 }} />
                            </ToolButton>
                          </ToolButtonSlot>
                        </Tooltip>
                      </Box>
                    </Stack>
                  </SectionBox>
                </Box>
              )}
              <DataGrid
                columns={columns}
                rows={data?.rows ?? EMPTY_SUMMARY_ROWS}
                getRowId={getRowId}
                disableColumnMenu
                loading={isFetching}
                slots={DATA_GRID_SLOTS}
                paginationMode='server'
                paginationModel={paginationModel}
                pageSizeOptions={PAGE_SIZE_OPTIONS}
                onPaginationModelChange={setPaginationModel}
                rowCount={total}
                getRowHeight={getRowHeight}
                sx={DATA_GRID_SX}
              />
            </Card>
          </Grid>
        </Grid>
        <BootstrapDialog fullWidth maxWidth='xs' onClose={handleClose} aria-labelledby='บรรทึกความดี' open={open}>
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
          <TimelineGoodness info={info} user={user} onDeleted={onDeletedGoodness} />
        </BootstrapDialog>
        <BootstrapDialog
          fullWidth
          maxWidth='xs'
          onClose={handleCloseConfirm}
          aria-labelledby='บรรทึกความดี'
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
              {`คุณต้องการลบข้อมูลการการบันทึกความดีนี้ ใช่หรือไม่?`}
            </DialogContentText>
          </DialogContent>
          <DialogActions className='dialog-goodness-dense'>
            <Button color='secondary' onClick={handleCloseConfirm}>
              ยกเลิก
            </Button>
            <Button variant='contained' color='error' onClick={handleConfirm}>
              ยืนยัน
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
