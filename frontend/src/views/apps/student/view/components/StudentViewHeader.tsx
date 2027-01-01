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
import { ArrowLeft, BookOpen, Check, Copy, IdCard, School } from 'lucide-react';
import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import { AlertCircle, HandHeart, PencilLine, Trophy } from '@/@core/components/icon/lucide';
import { DESIGN_COLORS } from '@/@core/theme/tokens/colors';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { getInitials } from '@/@core/utils/get-initials';
import type { Theme } from '@mui/material/styles';
import type { ReactNode } from 'react';
import type { StudentData, StudentTrophyOverview } from '@/types/apps/studentTypes';
import { useStudentReturnPath } from '../useStudentReturnPath';
import { getEducationStatus } from '@/views/apps/student/utils/student-education-status';
import { getClassroomLabel, getStudentFullName } from '../utils/studentViewFormat';

interface StudentViewHeaderProps {
  student: StudentData;
  trophyOverview: StudentTrophyOverview | undefined;
  isTrophyLoading: boolean;
  image: string | null;
  isImageLoading: boolean;
  canEdit: boolean;
}

type StatTone = 'warning' | 'success' | 'error';

interface StatTileProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  tone: StatTone;
  isLoading: boolean;
  hasValue: boolean;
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

const formatSignedScore = (score: number | undefined, sign: '+' | '-'): string | number => {
  if (score === undefined) return '-';
  return score > 0 ? `${sign}${score.toLocaleString('th-TH')}` : 0;
};

const buildHeaderStats = (
  trophyOverview: StudentTrophyOverview | undefined,
  isTrophyLoading: boolean,
): StatTileProps[] => {
  const totalTrophy = trophyOverview?.totalTrophy;
  const goodScore = trophyOverview?.goodScore;
  const badScore = trophyOverview?.badScore;
  return [
    {
      label: 'โล่',
      value: totalTrophy === undefined ? '-' : totalTrophy.toLocaleString('th-TH'),
      icon: <Trophy />,
      tone: 'warning',
      isLoading: isTrophyLoading,
      hasValue: totalTrophy !== undefined && totalTrophy > 0,
    },
    {
      label: 'ความดี',
      value: formatSignedScore(goodScore, '+'),
      icon: <HandHeart />,
      tone: 'success',
      isLoading: isTrophyLoading,
      hasValue: goodScore !== undefined && goodScore > 0,
    },
    {
      label: 'ความประพฤติ',
      value: formatSignedScore(badScore, '-'),
      icon: <AlertCircle />,
      tone: 'error',
      isLoading: isTrophyLoading,
      hasValue: badScore !== undefined && badScore > 0,
    },
  ];
};

const StatTile = ({ label, value, icon, tone, isLoading, hasValue }: StatTileProps) => (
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
        variant='h6'
        sx={{
          m: 0,
          mt: 0.25,
          fontWeight: 600,
          lineHeight: 1.25,
          fontVariantNumeric: 'tabular-nums',
          color: hasValue && tone !== 'warning' ? `${tone}.text` : 'text.primary',
        }}
      >
        {isLoading ? <Skeleton width={36} /> : value}
      </Typography>
    </Box>
  </Box>
);

const CopyStudentIdButton = ({ studentId }: { studentId: string }) => {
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
      await navigator.clipboard.writeText(studentId);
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
    <Tooltip title={isCopied ? 'คัดลอกแล้ว' : 'คัดลอกรหัสนักเรียน'}>
      <IconButton
        type='button'
        size='small'
        onClick={handleCopy}
        aria-label={isCopied ? 'คัดลอกรหัสนักเรียนแล้ว' : 'คัดลอกรหัสนักเรียน'}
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

const BehaviorBalanceBar = ({ trophyOverview }: { trophyOverview: StudentTrophyOverview }) => {
  const totalPoints = trophyOverview.goodScore + trophyOverview.badScore;
  if (totalPoints <= 0) return null;

  const goodPercent = Math.round((trophyOverview.goodScore / totalPoints) * 100);
  const netScore = trophyOverview.netScore;
  const netLabel = netScore > 0 ? `+${netScore.toLocaleString('th-TH')}` : netScore.toLocaleString('th-TH');
  const netColor = netScore > 0 ? 'success.text' : netScore < 0 ? 'error.text' : 'text.secondary';

  return (
    <Box sx={{ mt: 2.5 }}>
      <Stack direction='row' sx={{ justifyContent: 'space-between', alignItems: 'baseline', mb: 1, gap: 2 }}>
        <Typography variant='caption' color='text.secondary'>
          สัดส่วนคะแนนความดีและความประพฤติ
        </Typography>
        <Typography variant='caption' sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: netColor }}>
          คะแนนสุทธิ {netLabel}
        </Typography>
      </Stack>
      <Box
        aria-hidden='true'
        sx={{
          height: 6,
          width: '100%',
          borderRadius: SHAPE_TOKENS.full,
          overflow: 'hidden',
          display: 'flex',
          bgcolor: 'action.hover',
        }}
      >
        {goodPercent > 0 && (
          <Box sx={{ width: `${goodPercent}%`, bgcolor: 'success.main', transition: 'width 240ms ease' }} />
        )}
        {goodPercent < 100 && <Box sx={{ flex: 1, bgcolor: 'error.main', transition: 'width 240ms ease' }} />}
      </Box>
    </Box>
  );
};

/** ส่วนหัวของหน้าข้อมูลนักเรียน */
const StudentViewHeader = ({
  student,
  trophyOverview,
  isTrophyLoading,
  image,
  isImageLoading,
  canEdit,
}: StudentViewHeaderProps) => {
  const backPath = useStudentReturnPath();
  const account = student.user.account;
  const fullName = getStudentFullName(student);
  const statusInfo = getEducationStatus(student);
  const room = getClassroomLabel(student);
  const program = student.program?.name;
  const stats = buildHeaderStats(trophyOverview, isTrophyLoading);

  return (
    <Box id='student-view-header'>
      <Stack
        direction='row'
        sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, mb: 3 }}
      >
        <Button
          id='student-view-back-button'
          component={Link}
          replace
          href={backPath}
          startIcon={<ArrowLeft size={18} />}
          color='inherit'
          sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}
        >
          ย้อนกลับ
        </Button>
        {canEdit && (
          <Button
            id='student-edit-button'
            component={Link}
            href={`/apps/student/edit/${student.id}`}
            variant='contained'
            disableElevation
            startIcon={<PencilLine />}
          >
            แก้ไขข้อมูล
          </Button>
        )}
      </Stack>

      <Card sx={{ overflow: 'hidden' }}>
        <Box
          sx={{
            p: { xs: 4, sm: 5 },
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', xl: 'minmax(0, 1fr) minmax(26rem, 44%)' },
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
                src={image || undefined}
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
                {getInitials(`${account.firstName} ${account.lastName}`)}
              </Avatar>
            )}

            <Box sx={{ minWidth: 0, flex: 1, overflowWrap: 'anywhere' }}>
              <Stack direction='row' sx={{ gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
                <Typography component='h1' variant='h5' sx={{ fontWeight: 600, lineHeight: 1.3 }}>
                  {fullName}
                </Typography>
                <StatusBadge id='student-status-chip' {...statusInfo} />
              </Stack>

              <Stack
                direction='row'
                sx={{ columnGap: 3, rowGap: 1, flexWrap: 'wrap', alignItems: 'center', mt: 1.5, color: 'text.secondary' }}
              >
                <Stack direction='row' spacing={1} sx={{ alignItems: 'center' }}>
                  <IdCard size={16} aria-hidden='true' />
                  <Typography variant='body2' sx={{ fontVariantNumeric: 'tabular-nums' }}>
                    รหัสนักเรียน {student.studentId}
                  </Typography>
                  <CopyStudentIdButton studentId={student.studentId} />
                </Stack>
                {room && (
                  <Stack direction='row' spacing={1} sx={{ alignItems: 'center' }}>
                    <School size={16} aria-hidden='true' />
                    <Typography variant='body2'>{room}</Typography>
                  </Stack>
                )}
                {program && !room.includes(program) && (
                  <Stack direction='row' spacing={1} sx={{ alignItems: 'center' }}>
                    <BookOpen size={16} aria-hidden='true' />
                    <Typography variant='body2'>{program}</Typography>
                  </Stack>
                )}
              </Stack>
            </Box>
          </Stack>

          <Box sx={{ borderTop: { xs: 1, xl: 0 }, borderColor: 'divider', pt: { xs: 3.5, xl: 0 } }}>
            <Box
              component='dl'
              sx={{ m: 0, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: { xs: 1.5, sm: 2 } }}
            >
              {stats.map((stat) => (
                <StatTile key={stat.label} {...stat} />
              ))}
            </Box>
            {!isTrophyLoading && trophyOverview !== undefined && <BehaviorBalanceBar trophyOverview={trophyOverview} />}
          </Box>
        </Box>
      </Card>
    </Box>
  );
};

export default StudentViewHeader;
