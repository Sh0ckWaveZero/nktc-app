import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

import type { StudentData } from '@/types/apps/studentTypes';

const birthDateFormatter = new Intl.DateTimeFormat('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });

const formatBirthDate = (value: string | null): string | null => {
  if (!value) return null;
  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : birthDateFormatter.format(date);
};

const statusMap: Record<string, { label: string; color: 'success' | 'error' | 'info' | 'default' }> = {
  active: { label: 'กำลังศึกษา', color: 'success' },
  inactive: { label: 'ไม่ได้ศึกษา', color: 'error' },
  graduated: { label: 'สำเร็จการศึกษา', color: 'info' },
};

const DetailRow = ({ label, value }: { label: string; value: ReactNode }) => (
  <Box sx={{ display: 'flex', mb: 3, gap: 2, alignItems: 'center' }}>
    <Box sx={{ fontWeight: 500, minWidth: 148, color: 'text.secondary', flexShrink: 0, fontSize: '0.875rem' }}>
      {label}
    </Box>
    <Box sx={{ color: 'text.primary', fontSize: '0.875rem', display: 'flex', alignItems: 'center' }}>
      {value ?? '-'}
    </Box>
  </Box>
);

// ── Student detail card ─────────────────────────────────────────────────────────

const StudentDetailCard = ({ student }: { student: StudentData | undefined }) => {
  if (!student) {
    return (
      <Card>
        <CardContent>
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} variant='text' height={28} sx={{ mb: 1.5 }} />
          ))}
        </CardContent>
      </Card>
    );
  }

  const { user, program, department, level, studentId, status } = student;
  const account = user.account;

  const address = [account.addressLine1, account.subdistrict, account.district, account.province, account.postcode]
    .filter(Boolean)
    .join(' ');

  const statusInfo = statusMap[status] ?? { label: status, color: 'default' as const };

  return (
    <Card>
      <CardContent sx={{ pt: 5, pb: '20px !important' }}>
        <Typography variant='h6' sx={{ mb: 4 }}>
          ข้อมูลส่วนตัว
        </Typography>

        <DetailRow label='รหัสนักเรียน' value={studentId} />
        <DetailRow
          label='สถานะ'
          value={
            status === 'active' ? (
              statusInfo.label
            ) : (
              <Chip size='small' label={statusInfo.label} color={statusInfo.color} />
            )
          }
        />
        <DetailRow label='วันเกิด' value={formatBirthDate(account.birthDate)} />
        <DetailRow label='เลขบัตรประชาชน' value={account.idCard} />
        <DetailRow label='เบอร์โทรศัพท์' value={account.phone} />
        <DetailRow label='ที่อยู่' value={address || null} />

        {(program || department || level) && (
          <>
            <Typography variant='h6' sx={{ mt: 8, mb: 4 }}>
              ข้อมูลการศึกษา
            </Typography>
            {level && <DetailRow label='ระดับชั้น' value={level.levelFullName} />}
            {program && <DetailRow label='สาขาวิชา' value={program.name} />}
            {department && <DetailRow label='แผนก' value={department.name} />}
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default StudentDetailCard;
