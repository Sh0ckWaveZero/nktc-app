import { MonitorSmartphone, UserRound, Laptop, Smartphone } from 'lucide-react';
import { CheckCircleOutline } from '@/@core/components/icon/lucide';
import SettingsField from './settings-field';
import Link from 'next/link';
import { Box, Button, Card, CardContent, TextField, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';

import AccountIdentity from './account-identity';
import { useAuth } from '@/hooks/useAuth';
import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import { authClient } from '@/libs/better-auth/client';

import type { AuthenticationMethodsState } from '../hooks/useAuthenticationMethods';

interface SecurityOverviewProps {
  methods: AuthenticationMethodsState;
  children?: React.ReactNode;
}

interface SecurityCheckItem {
  label: string;
  ok: boolean;
  detail: string;
}

interface DeviceSessionItem {
  id: string;
  userAgent?: string | null;
  createdAtLabel: string;
}

const SESSION_DATE_FORMAT = new Intl.DateTimeFormat('th-TH', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

const listDevices = async (): Promise<DeviceSessionItem[]> => {
  const { data, error } = await authClient.listSessions();
  if (error) throw new Error('ไม่สามารถโหลดรายการอุปกรณ์ได้');
  return data.map(({ id, userAgent, createdAt }) => ({
    id,
    userAgent,
    createdAtLabel: SESSION_DATE_FORMAT.format(new Date(createdAt)),
  }));
};

const getDeviceName = (agent: string): string => {
  const platform = agent.match(/iPhone|iPad|Android|Windows|Macintosh|Linux/i)?.[0];
  const browser = agent.match(/Edg|OPR|Firefox|FxiOS|Chrome|CriOS|Safari/i)?.[0];
  const name = /Edg/.test(agent)
    ? 'Edge'
    : /OPR/.test(agent)
      ? 'Opera'
      : browser === 'CriOS'
        ? 'Chrome'
        : browser === 'FxiOS'
          ? 'Firefox'
          : browser;
  return [platform === 'Macintosh' ? 'Mac' : platform, name].filter(Boolean).join(' / ') || 'ไม่ทราบอุปกรณ์';
};

const getSessionDetail = ({
  isError,
  hasCurrentSession,
  totalSessions,
}: {
  isError: boolean;
  hasCurrentSession: boolean;
  totalSessions: number;
}): string => {
  if (isError) return 'โหลดไม่สำเร็จ';
  if (!hasCurrentSession) return 'ไม่พบเซสชันปัจจุบัน';
  return totalSessions === 1 ? 'เฉพาะอุปกรณ์นี้' : `อีก ${totalSessions - 1} เซสชัน`;
};

const getEmailDetail = (email: string, isVerified: boolean): string => {
  if (!email) return 'ยังไม่ได้ระบุ';
  return isVerified ? 'ยืนยันแล้ว' : 'ยังไม่ได้ยืนยัน';
};

const SecurityCheckRow = ({ check, isLoading }: { check: SecurityCheckItem; isLoading: boolean }) => (
  <Stack
    direction='row'
    sx={{
      alignItems: 'center',
      p: 3,
      gap: 2,
      flexWrap: 'wrap',
      bgcolor: 'background.paper',
      border: 1,
      borderColor: 'var(--settings-divider)',
      borderRadius: 1,
    }}
  >
    <CheckCircleOutline
      sx={{
        bgcolor: check.ok ? 'var(--settings-success)' : 'action.hover',
        borderRadius: '50%',
        p: 0.75,
        width: 24,
        height: 24,
      }}
      color={check.ok ? 'success' : 'disabled'}
    />
    <Typography variant='body2' sx={{ flex: 1, minWidth: { xs: 'calc(100% - 32px)', sm: 128 } }}>
      {check.label}
    </Typography>
    {isLoading ? (
      <Skeleton width={100} />
    ) : (
      <Typography variant='caption' color='text.secondary' sx={{ ml: { xs: 8, sm: 0 } }}>
        {check.detail}
      </Typography>
    )}
  </Stack>
);

const SessionDeviceRow = ({ device, isCurrent }: { device: DeviceSessionItem; isCurrent: boolean }) => {
  const isMobile = /Android|iPhone|iPad/i.test(device.userAgent ?? '');

  return (
    <Stack
      direction='row'
      sx={{
        bgcolor: 'action.hover',
        p: 3,
        borderRadius: 1,
        alignItems: 'center',
        gap: 2,
        flexWrap: 'wrap',
      }}
    >
      <Box
        sx={{
          display: 'grid',
          placeItems: 'center',
          width: 32,
          height: 32,
          borderRadius: 1,
          bgcolor: isCurrent ? 'var(--settings-accent)' : 'action.hover',
          color: isCurrent ? 'primary.main' : 'text.secondary',
        }}
      >
        {isMobile ? <Smartphone size={18} /> : <Laptop size={18} />}
      </Box>
      <Box sx={{ flex: 1, minWidth: 130 }}>
        <Typography variant='body2'>{getDeviceName(device.userAgent ?? '')}</Typography>
        <Typography variant='caption' color='text.secondary'>
          เข้าสู่ระบบเมื่อ {device.createdAtLabel}
        </Typography>
      </Box>
      {isCurrent && <StatusBadge compact tone='success' label='อุปกรณ์นี้' />}
    </Stack>
  );
};

const SessionDeviceList = ({
  devices,
  currentSessionId,
  isPending,
  isError,
  onRetry,
}: {
  devices?: DeviceSessionItem[];
  currentSessionId: string;
  isPending: boolean;
  isError: boolean;
  onRetry: () => void;
}) => {
  if (isPending) return <Skeleton role='status' aria-label='กำลังโหลดอุปกรณ์' variant='rounded' height={42} />;
  if (isError) {
    return (
      <Button color='secondary' onClick={onRetry}>
        โหลดอุปกรณ์ไม่สำเร็จ ลองอีกครั้ง
      </Button>
    );
  }
  if (!devices || devices.length === 0) return <Typography variant='body2'>ไม่พบเซสชันที่ใช้งานอยู่</Typography>;

  const sortedDevices = devices.toSorted(
    (a, b) => Number(b.id === currentSessionId) - Number(a.id === currentSessionId),
  );
  return sortedDevices.map((device) => (
    <SessionDeviceRow key={device.id} device={device} isCurrent={device.id === currentSessionId} />
  ));
};

/** แสดงข้อมูลบัญชีและเซสชัน Better Auth โดยไม่เก็บ token ใน query cache */
const SecurityOverview = ({ children, methods: { session, isSessionPending } }: SecurityOverviewProps) => {
  const { user: profile } = useAuth();
  const devices = useQuery({
    queryKey: ['account', 'sessions', session?.session.id],
    queryFn: listDevices,
    enabled: Boolean(session),
    retry: false,
  });

  if (!session) {
    return (
      <>
        {isSessionPending && (
          <Card role='status' aria-label='กำลังโหลดข้อมูลบัญชี'>
            <Skeleton variant='rounded' height={238} />
          </Card>
        )}
        {children}
      </>
    );
  }

  const { user } = session;
  const name = [profile?.account?.firstName, profile?.account?.lastName].filter(Boolean).join(' ') || user.name;
  const email = user.email && !user.email.toLowerCase().endsWith('.invalid') ? user.email : '';
  const isEmailVerified = Boolean(email && user.emailVerified);
  const hasCurrentSession = Boolean(devices.data?.some((device) => device.id === session.session.id));
  const checks: SecurityCheckItem[] = [
    {
      label: 'การยืนยันสองขั้นตอน',
      ok: Boolean(user.twoFactorEnabled),
      detail: user.twoFactorEnabled ? 'เปิดใช้งานผ่านแอปยืนยันตัวตน' : 'ยังไม่เปิดใช้งาน',
    },
    {
      label: 'อุปกรณ์ที่เข้าสู่ระบบ',
      ok: hasCurrentSession,
      detail: getSessionDetail({
        isError: devices.isError,
        hasCurrentSession,
        totalSessions: devices.data?.length ?? 1,
      }),
    },
    {
      label: 'อีเมลบัญชี',
      ok: isEmailVerified,
      detail: getEmailDetail(email, isEmailVerified),
    },
  ];
  const completed = checks.filter((check) => check.ok).length;

  return (
    <>
      <Card sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '2fr 3fr' } }}>
        <Box sx={{ p: 5, minWidth: 0 }}>
          <AccountIdentity
            name={name}
            src={profile?.account?.avatar}
            jobTitle={profile?.teacher?.jobTitle}
            email={email}
          />
          <Typography variant='body2' color='text.secondary' sx={{ mt: 4 }}>
            ตรวจสอบข้อมูลบัญชี วิธีเข้าสู่ระบบ และอุปกรณ์ที่ใช้บัญชีนี้
          </Typography>
        </Box>
        <Stack
          spacing={1.5}
          sx={{
            p: 5,
            bgcolor: 'action.hover',
            borderLeft: { lg: 1 },
            borderTop: { xs: 1, lg: 0 },
            borderColor: { xs: 'var(--settings-divider)', lg: 'var(--settings-divider)' },
          }}
        >
          <Stack direction='row' sx={{ justifyContent: 'space-between' }}>
            <Typography variant='body2'>ตรวจสอบความปลอดภัย</Typography>
            {!devices.isPending && !devices.isError && (
              <Typography variant='subtitle2' sx={{ fontSize: 17, fontWeight: 600 }}>
                {completed} / {checks.length}
              </Typography>
            )}
          </Stack>
          <Stack direction='row' spacing={1} aria-hidden>
            {checks.map((check, index) => (
              <Box
                key={check.label}
                sx={{
                  height: 8,
                  my: 1,
                  flex: 1,
                  borderRadius: 4,
                  bgcolor: index < completed ? 'success.main' : 'action.disabledBackground',
                }}
              />
            ))}
          </Stack>
          {checks.map((check, index) => (
            <SecurityCheckRow key={check.label} check={check} isLoading={devices.isPending && index === 1} />
          ))}
        </Stack>
      </Card>
      <Card>
        <CardContent>
          <Typography component='h2' variant='subtitle1'>
            <UserRound />
            ข้อมูลส่วนตัว
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 11.5, mt: -0.5 }}>
            ชื่อและอีเมลที่แสดงในระบบ
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={4} sx={{ mt: 4 }}>
            {[
              ['account-name', 'ชื่อและนามสกุล', name],
              ['account-email', 'อีเมล', email || 'ยังไม่ได้ระบุ'],
            ].map(([id, label, value]) => (
              <SettingsField key={id} id={id} label={label}>
                <TextField id={id} fullWidth size='small' value={value} slotProps={{ input: { readOnly: true } }} />
              </SettingsField>
            ))}
          </Stack>
        </CardContent>
        <Box
          sx={{
            textAlign: 'right',
            px: 5,
            py: 3,
            borderTop: 1,
            borderColor: 'var(--settings-divider)',
            bgcolor: 'action.hover',
          }}
        >
          <Button component={Link} href='/pages/account-settings?tab=account' size='small' variant='contained'>
            แก้ไขข้อมูลส่วนตัว
          </Button>
        </Box>
      </Card>
      {children}
      <Card>
        <CardContent>
          <Stack spacing={2}>
            <Typography component='h2' variant='subtitle1'>
              <MonitorSmartphone />
              อุปกรณ์ที่เข้าสู่ระบบ
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ pl: 11.5, pb: 2 }}>
              แสดงเซสชันที่ใช้งานผ่าน Better Auth
            </Typography>
            <SessionDeviceList
              devices={devices.data}
              currentSessionId={session.session.id}
              isPending={devices.isPending}
              isError={devices.isError}
              onRetry={() => void devices.refetch()}
            />
          </Stack>
        </CardContent>
      </Card>
    </>
  );
};

export default SecurityOverview;
