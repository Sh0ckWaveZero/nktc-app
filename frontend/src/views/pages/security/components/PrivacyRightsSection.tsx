'use client';

import { useState } from 'react';
import { toast } from 'react-toastify';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Download, FileText, ShieldCheck } from 'lucide-react';
import DashboardWidget from '@/@core/components/dashboard/DashboardWidget';
import StatusBadge, { type StatusTone } from '@/@core/components/dashboard/StatusBadge';
import WidgetHeader from '@/@core/components/dashboard/WidgetHeader';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import {
  downloadMyPersonalData,
  useCreateDataRequest,
  useMyConsents,
  useMyDataRequests,
  useUpdateConsent,
  type DsarStatus,
  type DsarType,
} from '@/hooks/queries/usePrivacy';

const DSAR_TYPE_LABELS: Record<DsarType, string> = {
  ACCESS: 'ขอเข้าถึงข้อมูลส่วนบุคคล',
  PORTABILITY: 'ขอรับสำเนาข้อมูล (JSON)',
  RECTIFICATION: 'ขอแก้ไขข้อมูลให้ถูกต้อง',
  ERASURE: 'ขอลบหรือทำลายข้อมูล',
  OBJECTION: 'ขอคัดค้านการประมวลผล',
};

const DSAR_STATUS_META: Record<DsarStatus, { label: string; tone: StatusTone }> = {
  PENDING: { label: 'รอดำเนินการ', tone: 'warning' },
  IN_PROGRESS: { label: 'กำลังดำเนินการ', tone: 'info' },
  COMPLETED: { label: 'เสร็จสิ้น', tone: 'success' },
  REJECTED: { label: 'ปฏิเสธคำขอ', tone: 'error' },
};

const formatThaiDate = (value?: string | null): string => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' });
};

const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (error && typeof error === 'object' && 'response' in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    if (response?.data?.message) return response.data.message;
  }
  return fallback;
};

const PrivacyRightsSection = () => {
  const { data: consentData, isLoading: isConsentsLoading } = useMyConsents();
  const { data: myRequests, isLoading: isRequestsLoading } = useMyDataRequests();
  const updateConsent = useUpdateConsent();
  const createRequest = useCreateDataRequest();

  const [requestType, setRequestType] = useState<DsarType>('ACCESS');
  const [reason, setReason] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const handleToggleConsent = async (purpose: string, nextValue: boolean) => {
    try {
      await updateConsent.mutateAsync({ purpose, granted: nextValue });
      toast.success(nextValue ? 'บันทึกความยินยอมแล้ว' : 'ถอนความยินยอมแล้ว');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'ไม่สามารถอัปเดตความยินยอมได้'));
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await downloadMyPersonalData();
      toast.success('ดาวน์โหลดสำเนาข้อมูลส่วนตัวเรียบร้อยแล้ว');
    } catch {
      toast.error('ไม่สามารถดาวน์โหลดข้อมูลส่วนตัวได้');
    } finally {
      setIsExporting(false);
    }
  };

  const handleSubmitRequest = async () => {
    try {
      await createRequest.mutateAsync({ type: requestType, reason: reason.trim() || undefined });
      setReason('');
      toast.success('ยื่นคำขอใช้สิทธิเรียบร้อยแล้ว');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'ไม่สามารถยื่นคำขอได้'));
    }
  };

  return (
    <Stack sx={{ gap: { xs: 4, md: 6 } }}>
      <DashboardWidget id='privacy-consents-card' sx={{ height: 'auto' }}>
        <WidgetHeader
          id='privacy-consents-title'
          icon={<ShieldCheck />}
          title='การตั้งค่าความยินยอม (PDPA)'
        />
        {isConsentsLoading ? (
          <Stack role='status' aria-label='กำลังโหลดการตั้งค่าความยินยอม' sx={{ gap: 2 }}>
            <Skeleton variant='rounded' height={56} />
            <Skeleton variant='rounded' height={56} />
          </Stack>
        ) : (
          <Stack sx={{ gap: 2 }}>
            {(consentData?.items ?? []).map((item) => (
              <Box
                key={item.key}
                sx={{
                  p: 2,
                  borderRadius: SHAPE_TOKENS.surface,
                  border: 1,
                  borderColor: 'divider',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2,
                  flexWrap: 'wrap',
                }}
              >
                <Box sx={{ flex: '1 1 260px' }}>
                  <Stack direction='row' sx={{ alignItems: 'center', gap: 1, mb: 0.5, flexWrap: 'wrap' }}>
                    <Typography variant='body2' sx={{ fontWeight: 600 }}>
                      {item.title}
                    </Typography>
                    <StatusBadge
                      compact
                      tone={item.required ? 'info' : item.granted ? 'success' : 'neutral'}
                      label={item.required ? 'จำเป็นต่อภารกิจ' : item.granted ? 'ยินยอมแล้ว' : 'ยังไม่ยินยอม'}
                    />
                    {item.isSensitive && <StatusBadge compact tone='error' label='ข้อมูลอ่อนไหว' />}
                  </Stack>
                  <Typography variant='body2' color='text.secondary'>
                    {item.description}
                  </Typography>
                </Box>
                <Switch
                  id={`consent-switch-${item.key}`}
                  checked={item.required ? true : item.granted}
                  disabled={item.required || updateConsent.isPending}
                  onChange={(_event, checked) => void handleToggleConsent(item.key, checked)}
                  slotProps={{ input: { 'aria-label': item.title } }}
                />
              </Box>
            ))}
          </Stack>
        )}
      </DashboardWidget>

      <DashboardWidget id='privacy-dsar-card' sx={{ height: 'auto' }}>
        <WidgetHeader
          id='privacy-dsar-title'
          icon={<FileText />}
          title='สิทธิของเจ้าของข้อมูลส่วนบุคคล (DSAR)'
        />
        <Stack sx={{ gap: 3 }}>
          <Stack direction='row' sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
            <Typography variant='body2' color='text.secondary'>
              ดาวน์โหลดสำเนาข้อมูลส่วนบุคคลของคุณในรูปแบบ JSON ได้ทันที หรือยื่นคำขอให้ผู้ดูแลระบบดำเนินการ
            </Typography>
            <Button
              id='privacy-export-data-button'
              variant='outlined'
              size='small'
              startIcon={<Download size={16} />}
              disabled={isExporting}
              onClick={() => void handleExport()}
            >
              {isExporting ? 'กำลังเตรียมไฟล์...' : 'ดาวน์โหลดข้อมูลของฉัน'}
            </Button>
          </Stack>

          <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2, alignItems: { sm: 'flex-start' } }}>
            <FormControl size='small' sx={{ minWidth: 220 }}>
              <InputLabel id='dsar-type-label'>ประเภทคำขอ</InputLabel>
              <Select
                labelId='dsar-type-label'
                id='dsar-type-select'
                value={requestType}
                label='ประเภทคำขอ'
                onChange={(event) => setRequestType(event.target.value as DsarType)}
              >
                {(Object.keys(DSAR_TYPE_LABELS) as DsarType[]).map((type) => (
                  <MenuItem key={type} value={type}>
                    {DSAR_TYPE_LABELS[type]}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              id='dsar-reason-input'
              size='small'
              fullWidth
              label='รายละเอียดเพิ่มเติม (ถ้ามี)'
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              slotProps={{ htmlInput: { maxLength: 1000 } }}
            />
            <Button
              id='dsar-submit-button'
              variant='contained'
              size='small'
              disabled={createRequest.isPending}
              onClick={() => void handleSubmitRequest()}
              sx={{ minWidth: 120, minHeight: 40 }}
            >
              ยื่นคำขอ
            </Button>
          </Stack>

          {isRequestsLoading ? (
            <Stack role='status' aria-label='กำลังโหลดประวัติคำขอ' sx={{ gap: 1 }}>
              <Skeleton variant='rounded' height={40} />
              <Skeleton variant='rounded' height={40} />
            </Stack>
          ) : (myRequests ?? []).length === 0 ? (
            <Typography variant='body2' color='text.secondary'>
              ยังไม่มีประวัติคำขอใช้สิทธิ
            </Typography>
          ) : (
            <Box sx={{ overflowX: 'auto' }}>
              <Table size='small' aria-label='ประวัติคำขอใช้สิทธิของคุณ'>
                <TableHead>
                  <TableRow>
                    <TableCell>วันที่ยื่น</TableCell>
                    <TableCell>ประเภทคำขอ</TableCell>
                    <TableCell>สถานะ</TableCell>
                    <TableCell>หมายเหตุผู้ดูแล</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(myRequests ?? []).map((row) => {
                    const meta = DSAR_STATUS_META[row.status] ?? DSAR_STATUS_META.PENDING;
                    return (
                      <TableRow key={row.id}>
                        <TableCell>{formatThaiDate(row.createdAt)}</TableCell>
                        <TableCell>{DSAR_TYPE_LABELS[row.type] ?? row.type}</TableCell>
                        <TableCell>
                          <StatusBadge compact tone={meta.tone} label={meta.label} />
                        </TableCell>
                        <TableCell>{row.adminNote || '-'}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Box>
          )}
        </Stack>
      </DashboardWidget>
    </Stack>
  );
};

export default PrivacyRightsSection;
