'use client';

import { useState } from 'react';
import { toast } from 'react-toastify';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { ClipboardCheck } from 'lucide-react';
import DashboardWidget from '@/@core/components/dashboard/DashboardWidget';
import StatusBadge, { type StatusTone } from '@/@core/components/dashboard/StatusBadge';
import WidgetHeader from '@/@core/components/dashboard/WidgetHeader';
import {
  useAdminDataRequests,
  useAnonymizeDataRequest,
  useUpdateDataRequestStatus,
  type DataSubjectRequestRow,
  type DsarStatus,
  type DsarType,
} from '@/hooks/queries/usePrivacy';

const DSAR_TYPE_LABELS: Record<DsarType, string> = {
  ACCESS: 'ขอเข้าถึงข้อมูล',
  PORTABILITY: 'ขอรับสำเนา (JSON)',
  RECTIFICATION: 'ขอแก้ไขข้อมูล',
  ERASURE: 'ขอลบข้อมูล',
  OBJECTION: 'ขอคัดค้าน',
};

const DSAR_STATUS_META: Record<DsarStatus, { label: string; tone: StatusTone }> = {
  PENDING: { label: 'รอดำเนินการ', tone: 'warning' },
  IN_PROGRESS: { label: 'กำลังดำเนินการ', tone: 'info' },
  COMPLETED: { label: 'เสร็จสิ้น', tone: 'success' },
  REJECTED: { label: 'ปฏิเสธคำขอ', tone: 'error' },
};

const formatRequester = (row: DataSubjectRequestRow): string => {
  const account = row.user?.account;
  const fullName = `${account?.title ?? ''}${account?.firstName ?? ''} ${account?.lastName ?? ''}`.trim();
  return fullName || row.user?.username || '-';
};

const formatThaiDate = (value?: string | null): string => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' });
};

interface AdminDsarSectionProps {
  isAdmin: boolean;
}

const AdminDsarSection = ({ isAdmin }: AdminDsarSectionProps) => {
  const { data, isLoading } = useAdminDataRequests(isAdmin);
  const updateStatus = useUpdateDataRequestStatus();
  const anonymizeRequest = useAnonymizeDataRequest();

  const [selected, setSelected] = useState<DataSubjectRequestRow | null>(null);
  const [nextStatus, setNextStatus] = useState<DsarStatus>('IN_PROGRESS');
  const [adminNote, setAdminNote] = useState('');

  if (!isAdmin) return null;

  const handleOpen = (row: DataSubjectRequestRow) => {
    setSelected(row);
    setNextStatus(row.status);
    setAdminNote(row.adminNote ?? '');
  };

  const handleSave = async () => {
    if (!selected) return;
    try {
      await updateStatus.mutateAsync({
        id: selected.id,
        status: nextStatus,
        adminNote: adminNote.trim() || undefined,
      });
      toast.success('อัปเดตสถานะคำขอแล้ว');
      setSelected(null);
    } catch {
      toast.error('ไม่สามารถอัปเดตสถานะคำขอได้');
    }
  };

  const handleAnonymize = async () => {
    if (!selected) return;
    try {
      await anonymizeRequest.mutateAsync(selected.id);
      toast.success('ทำให้ข้อมูลไม่สามารถระบุตัวตนได้เรียบร้อยแล้ว');
      setSelected(null);
    } catch {
      toast.error('ไม่สามารถดำเนินการทำให้ข้อมูลไม่สามารถระบุตัวตนได้');
    }
  };

  const rows = data?.rows ?? [];

  return (
    <DashboardWidget id='admin-dsar-card' sx={{ height: 'auto' }}>
      <WidgetHeader
        id='admin-dsar-title'
        icon={<ClipboardCheck />}
        title='จัดการคำขอใช้สิทธิเจ้าของข้อมูล (ผู้ดูแลระบบ)'
      />
      {isLoading ? (
        <Stack role='status' aria-label='กำลังโหลดคำขอทั้งหมด' sx={{ gap: 1 }}>
          <Skeleton variant='rounded' height={44} />
          <Skeleton variant='rounded' height={44} />
        </Stack>
      ) : rows.length === 0 ? (
        <Typography variant='body2' color='text.secondary'>
          ยังไม่มีคำขอใช้สิทธิจากผู้ใช้งาน
        </Typography>
      ) : (
        <Box sx={{ overflowX: 'auto' }}>
          <Table size='small' aria-label='รายการคำขอใช้สิทธิทั้งหมด'>
            <TableHead>
              <TableRow>
                <TableCell>วันที่</TableCell>
                <TableCell>ผู้ยื่นคำขอ</TableCell>
                <TableCell>ประเภท</TableCell>
                <TableCell>สถานะ</TableCell>
                <TableCell>การจัดการ</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => {
                const meta = DSAR_STATUS_META[row.status] ?? DSAR_STATUS_META.PENDING;
                return (
                  <TableRow key={row.id}>
                    <TableCell>{formatThaiDate(row.createdAt)}</TableCell>
                    <TableCell>{formatRequester(row)}</TableCell>
                    <TableCell>{DSAR_TYPE_LABELS[row.type] ?? row.type}</TableCell>
                    <TableCell>
                      <StatusBadge compact tone={meta.tone} label={meta.label} />
                    </TableCell>
                    <TableCell>
                      <Button size='small' variant='outlined' onClick={() => handleOpen(row)}>
                        จัดการ
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Box>
      )}

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth maxWidth='sm'>
        <DialogTitle>อัปเดตสถานะคำขอใช้สิทธิ</DialogTitle>
        <DialogContent>
          <Stack sx={{ gap: 2, pt: 1 }}>
            <Typography variant='body2'>
              ผู้ยื่น: {selected ? formatRequester(selected) : '-'}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              รายละเอียด: {selected?.reason || '-'}
            </Typography>
            <FormControl size='small' fullWidth>
              <InputLabel id='admin-dsar-status-label'>สถานะ</InputLabel>
              <Select
                labelId='admin-dsar-status-label'
                value={nextStatus}
                label='สถานะ'
                onChange={(event) => setNextStatus(event.target.value as DsarStatus)}
              >
                {(Object.keys(DSAR_STATUS_META) as DsarStatus[]).map((status) => (
                  <MenuItem key={status} value={status}>
                    {DSAR_STATUS_META[status].label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label='หมายเหตุการดำเนินการ'
              multiline
              minRows={3}
              value={adminNote}
              onChange={(event) => setAdminNote(event.target.value)}
              slotProps={{ htmlInput: { maxLength: 1000 } }}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          {selected?.type === 'ERASURE' && selected.status !== 'COMPLETED' && (
            <Button
              color='error'
              variant='outlined'
              disabled={anonymizeRequest.isPending}
              onClick={() => void handleAnonymize()}
              sx={{ mr: 'auto' }}
            >
              Anonymize ข้อมูล
            </Button>
          )}
          <Button onClick={() => setSelected(null)}>ยกเลิก</Button>
          <Button variant='contained' disabled={updateStatus.isPending} onClick={() => void handleSave()}>
            บันทึก
          </Button>
        </DialogActions>
      </Dialog>
    </DashboardWidget>
  );
};

export default AdminDsarSection;
