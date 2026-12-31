'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import {
  ArrowLeft,
  AtSign,
  CalendarDays,
  Check,
  Copy,
  ExternalLink,
  Fingerprint,
  IdCard,
  MonitorSmartphone,
  ShieldCheck,
} from 'lucide-react';
import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import { useStudentProfileHref } from '@/hooks/use-student-profile-href';
import { DESIGN_COLORS } from '@/@core/theme/tokens/colors';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { getInitials } from '@/@core/utils/get-initials';
import type { Theme } from '@mui/material/styles';
import type { ReactNode } from 'react';
import {
  formatUserDateThai,
  getAccountStatusInfo,
  getRoleBadgeInfo,
  getUserFullName,
  getUserInitialsName,
  type ViewedUser,
} from '../utils/userViewFormat';

export interface UserSecuritySummary {
  twoFactorEnabled?: boolean;
  twoFactorCount?: number;
  passkeyCount?: number;
  activeSessionCount?: number;
}

interface UserViewHeaderProps {
  user: ViewedUser;
  backHref: string;
  image?: string | null;
  isImageLoading: boolean;
  canReadSecurity: boolean;
  security?: UserSecuritySummary;
  isSecurityLoading: boolean;
}

type StatTone = 'primary' | 'success' | 'warning' | 'info' | 'neutral';

interface StatTileProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  tone: StatTone;
  isLoading: boolean;
}

const COPY_RESET_MS = 1800;

const getSoftToneSx = (theme: Theme, tone: StatTone) => {
  const { light, dark } = DESIGN_COLORS.softStatus[tone];
  return {
    backgroundColor: light[0],
    color: light[1],
    ...theme.applyStyles('dark', { backgroundColor: dark[0], color: dark[1] }),
  };
};

const getMfaTile = (security?: UserSecuritySummary): Pick<StatTileProps, 'value' | 'tone'> => {
  if (!security) return { value: '-', tone: 'neutral' };
  if (security.twoFactorEnabled) return { value: 'เปิด', tone: 'success' };
  if (security.twoFactorCount) return { value: 'ปิด', tone: 'warning' };
  return { value: 'ยังไม่ตั้ง', tone: 'neutral' };
};

const buildSecurityTiles = (
  security: UserSecuritySummary | undefined,
  isSecurityLoading: boolean,
): StatTileProps[] => {
  const mfa = getMfaTile(security);
  const passkeyCount = security?.passkeyCount;
  const sessionCount = security?.activeSessionCount;

  return [
    {
      label: 'MFA',
      value: mfa.value,
      icon: <ShieldCheck />,
      tone: mfa.tone,
      isLoading: isSecurityLoading,
    },
    {
      label: 'Passkey',
      value: passkeyCount === undefined ? '-' : passkeyCount.toLocaleString('th-TH'),
      icon: <Fingerprint />,
      tone: passkeyCount && passkeyCount > 0 ? 'success' : 'neutral',
      isLoading: isSecurityLoading,
    },
    {
      label: 'เซสชัน',
      value: sessionCount === undefined ? '-' : sessionCount.toLocaleString('th-TH'),
      icon: <MonitorSmartphone />,
      tone: sessionCount && sessionCount > 0 ? 'info' : 'neutral',
      isLoading: isSecurityLoading,
    },
  ];
};

const StatTile = ({ label, value, icon, tone, isLoading }: StatTileProps) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      px: { xs: 2.5, sm: 3 },
      py: { xs: 2, sm: 2.5 },
      borderRadius: SHAPE_TOKENS.surface,
      bgcolor: 'customColors.tableHeaderBg',
      border: 1,
      borderColor: 'divider',
      minWidth: 0,
    }}
  >
    <Box
      aria-hidden='true'
      sx={(theme) => ({
        width: { xs: 34, sm: 38 },
        height: { xs: 34, sm: 38 },
        borderRadius: SHAPE_TOKENS.control,
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0,
        '& svg': { width: { xs: 17, sm: 19 }, height: { xs: 17, sm: 19 } },
        ...getSoftToneSx(theme, tone),
      })}
    >
      {icon}
    </Box>
    <Box sx={{ minWidth: 0, flex: 1 }}>
      <Typography component='dt' variant='caption' color='text.secondary' sx={{ display: 'block', lineHeight: 1.3 }}>
        {label}
      </Typography>
      <Typography
        component='dd'
        variant='subtitle1'
        sx={{
          m: 0,
          mt: 0.25,
          fontWeight: 600,
          lineHeight: 1.25,
          whiteSpace: 'nowrap',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {isLoading ? <Skeleton width={40} /> : value}
      </Typography>
    </Box>
  </Box>
);

const CopyUsernameButton = ({ username }: { username: string }) => {
  const [isCopied, setIsCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    },
    [],
  );

  const handleCopy = async () => {
    if (!navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(username);
      setIsCopied(true);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => setIsCopied(false), COPY_RESET_MS);
    } catch {
      setIsCopied(false);
    }
  };

  return (
    <Tooltip title={isCopied ? 'คัดลอกแล้ว' : 'คัดลอกชื่อผู้ใช้งาน'}>
      <IconButton
        type='button'
        size='small'
        onClick={handleCopy}
        aria-label={isCopied ? 'คัดลอกชื่อผู้ใช้งานแล้ว' : 'คัดลอกชื่อผู้ใช้งาน'}
        sx={{
          p: 0.5,
          color: isCopied ? 'success.text' : 'text.secondary',
          '&:hover': { color: isCopied ? 'success.text' : 'text.primary' },
        }}
      >
        {isCopied ? <Check size={14} /> : <Copy size={14} />}
      </IconButton>
    </Tooltip>
  );
};

/** ส่วนหัวของหน้าข้อมูลผู้ใช้งาน */
const UserViewHeader = ({
  user,
  backHref,
  image,
  isImageLoading,
  canReadSecurity,
  security,
  isSecurityLoading,
}: UserViewHeaderProps) => {
  const fullName = getUserFullName(user);
  const studentProfileHref = useStudentProfileHref(user.student?.id);
  const roleInfo = getRoleBadgeInfo(user.role);
  const statusInfo = getAccountStatusInfo(user.status, {
    mustChangePassword: user.mustChangePassword,
    lockedAt: user.lockedAt,
    lockedReason: user.lockedReason,
  });
  const createdDate = formatUserDateThai(user.createdAt);
  const memberCode = user.teacher?.teacherId
    ? { label: 'รหัสครู', value: user.teacher.teacherId }
    : user.student?.studentId
      ? { label: 'รหัสนักเรียน', value: user.student.studentId }
      : null;
  const stats = buildSecurityTiles(security, isSecurityLoading);

  return (
    <Box id='user-view-header'>
      <Stack
        direction='row'
        sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, mb: 3 }}
      >
        <Button
          id='user-view-back-button'
          component={Link}
          href={backHref}
          startIcon={<ArrowLeft size={18} />}
          color='inherit'
          sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}
        >
          ย้อนกลับ
        </Button>
        {user.student?.id && (
          <Button
            id='user-view-student-link'
            component={Link}
            href={studentProfileHref}
            variant='outlined'
            color='inherit'
            size='small'
            endIcon={<ExternalLink size={16} />}
            sx={{ borderColor: 'divider' }}
          >
            ดูข้อมูลนักเรียน
          </Button>
        )}
      </Stack>

      <Card sx={{ overflow: 'hidden' }}>
        <Box
          sx={{
            p: { xs: 4, sm: 5 },
            display: 'grid',
            gridTemplateColumns: canReadSecurity
              ? { xs: 'minmax(0, 1fr)', xl: 'minmax(0, 1fr) minmax(24rem, 42%)' }
              : 'minmax(0, 1fr)',
            alignItems: 'center',
            gap: { xs: 4, xl: 6 },
          }}
        >
          <Stack direction='row' spacing={{ xs: 3, sm: 4 }} sx={{ alignItems: 'center', minWidth: 0 }}>
            {isImageLoading ? (
              <Skeleton
                variant='circular'
                sx={{ width: { xs: 56, sm: 76 }, height: { xs: 56, sm: 76 }, flexShrink: 0 }}
              />
            ) : (
              <Avatar
                src={user.account?.avatar ? (image ?? undefined) : undefined}
                alt=''
                sx={(theme) => ({
                  width: { xs: 56, sm: 76 },
                  height: { xs: 56, sm: 76 },
                  fontSize: { xs: '1.125rem', sm: '1.5rem' },
                  fontWeight: 600,
                  flexShrink: 0,
                  border: 2,
                  borderColor: 'background.paper',
                  boxShadow: `0 0 0 1px ${theme.palette.divider}`,
                  backgroundColor: theme.palette.action.selected,
                  color: theme.palette.primary.main,
                })}
              >
                {getInitials(getUserInitialsName(user))}
              </Avatar>
            )}

            <Box sx={{ minWidth: 0, flex: 1, overflowWrap: 'anywhere' }}>
              <Stack direction='row' sx={{ gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
                <Typography component='h1' variant='h5' sx={{ fontWeight: 600, lineHeight: 1.3 }}>
                  {fullName}
                </Typography>
                <StatusBadge id='user-role-badge' label={roleInfo.label} tone={roleInfo.tone} />
                {statusInfo && <StatusBadge id='user-status-badge' label={statusInfo.label} tone={statusInfo.tone} />}
              </Stack>

              <Stack
                direction='row'
                sx={{ columnGap: 3, rowGap: 1, flexWrap: 'wrap', alignItems: 'center', mt: 1.5, color: 'text.secondary' }}
              >
                {user.username && (
                  <Stack direction='row' spacing={0.75} sx={{ alignItems: 'center' }}>
                    <AtSign size={15} aria-hidden='true' />
                    <Typography variant='body2'>{user.username}</Typography>
                    <CopyUsernameButton username={user.username} />
                  </Stack>
                )}
                {memberCode && (
                  <Stack direction='row' spacing={1} sx={{ alignItems: 'center' }}>
                    <IdCard size={16} aria-hidden='true' />
                    <Typography variant='body2' sx={{ fontVariantNumeric: 'tabular-nums' }}>
                      {memberCode.label} {memberCode.value}
                    </Typography>
                  </Stack>
                )}
                {createdDate && (
                  <Stack direction='row' spacing={1} sx={{ alignItems: 'center' }}>
                    <CalendarDays size={16} aria-hidden='true' />
                    <Typography variant='body2' sx={{ fontVariantNumeric: 'tabular-nums' }}>
                      สร้างเมื่อ {createdDate}
                    </Typography>
                  </Stack>
                )}
              </Stack>
            </Box>
          </Stack>

          {canReadSecurity && (
            <Box sx={{ borderTop: { xs: 1, xl: 0 }, borderColor: 'divider', pt: { xs: 3.5, xl: 0 } }}>
              <Box
                component='dl'
                sx={{ m: 0, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: { xs: 1.5, sm: 2 } }}
              >
                {stats.map((stat) => (
                  <StatTile key={stat.label} {...stat} />
                ))}
              </Box>
            </Box>
          )}
        </Box>
      </Card>
    </Box>
  );
};

export default UserViewHeader;
