'use client';

import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { visuallyHidden } from '@mui/utils';

export interface SummaryStat {
  label: string;
  value: number | string;
  dotColor?: 'primary.main' | 'success.main' | 'info.main' | 'warning.main' | 'error.main';
  isLoading?: boolean;
}

interface PageSummaryBarProps {
  id?: string;
  /** คงหัวข้อระดับ 1 ไว้ให้ screen reader และ aria-labelledby โดยไม่แสดงซ้ำกับ App Bar */
  screenReaderTitle?: string;
  /** ข้อความสรุปสั้น ๆ แบบ inline คั่นด้วยเส้นแนวตั้ง */
  facts?: (string | false | null | undefined)[];
  /** ตัวเลขสรุปแบบ inline พร้อมจุดสีสถานะ แทนการ์ดไอคอนขนาดใหญ่ */
  stats?: SummaryStat[];
  /** ปุ่มดำเนินการของหน้า ชิดขวาบนจอกว้าง */
  actions?: ReactNode;
  isLoading?: boolean;
}

const SummaryStatItem = ({ stat, isLoading }: { stat: SummaryStat; isLoading: boolean }) => (
  <Stack direction='row' spacing={1.5} sx={{ alignItems: 'center' }}>
    {stat.dotColor && (
      <Box
        aria-hidden='true'
        sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: stat.dotColor, flexShrink: 0 }}
      />
    )}
    <Typography component='span' variant='body2' color='text.secondary'>
      {stat.label}
    </Typography>
    {isLoading || stat.isLoading ? (
      <Skeleton role='status' aria-label={`กำลังโหลดจำนวน${stat.label}`} width={32} height={20} />
    ) : (
      <Typography
        component='span'
        variant='body2'
        sx={{ fontWeight: 600, color: 'text.primary', fontVariantNumeric: 'tabular-nums' }}
      >
        {typeof stat.value === 'number' ? stat.value.toLocaleString('th-TH') : stat.value}
      </Typography>
    )}
  </Stack>
);

const SummaryStatsRow = ({ stats, isLoading }: { stats: SummaryStat[]; isLoading: boolean }) => {
  if (stats.length === 0) return null;

  return (
    <Stack
      direction='row'
      divider={<Divider orientation='vertical' flexItem sx={{ height: 14, alignSelf: 'center' }} />}
      sx={{ flexWrap: 'wrap', alignItems: 'center', columnGap: 3, rowGap: 1.25 }}
    >
      {stats.map((stat) => (
        <SummaryStatItem key={stat.label} stat={stat} isLoading={isLoading} />
      ))}
    </Stack>
  );
};

const SummaryFactsRow = ({ facts, showSkeleton }: { facts: string[]; showSkeleton: boolean }) => {
  if (showSkeleton) {
    return (
      <Skeleton role='status' aria-label='กำลังโหลดข้อมูลสรุป' width={220} height={20} sx={{ maxWidth: '100%' }} />
    );
  }
  if (facts.length === 0) return null;

  return (
    <Stack
      direction='row'
      divider={<Divider orientation='vertical' flexItem sx={{ height: 12, alignSelf: 'center' }} />}
      sx={{ flexWrap: 'wrap', alignItems: 'center', columnGap: 3, rowGap: 0.75 }}
    >
      {facts.map((fact) => (
        <Typography key={fact} variant='body2' color='text.secondary'>
          {fact}
        </Typography>
      ))}
    </Stack>
  );
};

/** แถบสรุปและปุ่มดำเนินการแบบเรียบ สำหรับหน้าที่แสดงชื่อเมนูบน App Bar อยู่แล้ว */
const PageSummaryBar = ({
  id,
  screenReaderTitle,
  facts = [],
  stats = [],
  actions,
  isLoading = false,
}: PageSummaryBarProps) => {
  const visibleFacts = facts.filter((fact): fact is string => Boolean(fact));
  const showFactsSkeleton = isLoading && stats.length === 0 && facts.length > 0;
  const hasDetails = stats.length > 0 || visibleFacts.length > 0 || showFactsSkeleton;
  const hasContent = hasDetails || Boolean(actions);

  return (
    <>
      {screenReaderTitle && (
        <Box id={id ? `${id}-title` : undefined} component='h1' sx={visuallyHidden}>
          {screenReaderTitle}
        </Box>
      )}
      {hasContent && (
        <Box
          id={id}
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            columnGap: 4,
            rowGap: 2,
          }}
        >
          {hasDetails && (
            <Stack sx={{ flex: '1 1 260px', minWidth: 0, gap: 1.5 }} aria-live='polite'>
              <SummaryStatsRow stats={stats} isLoading={isLoading} />
              <SummaryFactsRow facts={visibleFacts} showSkeleton={showFactsSkeleton} />
            </Stack>
          )}
          {actions && (
            <Stack
              direction='row'
              useFlexGap
              sx={{
                flexShrink: 0,
                flexWrap: { xs: 'wrap', sm: 'nowrap' },
                gap: 1.5,
                ml: { xs: 0, sm: 'auto' },
                width: { xs: '100%', sm: 'auto' },
                '&:empty': { display: 'none' },
                '& > .MuiButton-root': { whiteSpace: 'nowrap', flex: { xs: '1 1 auto', sm: '0 0 auto' } },
              }}
            >
              {actions}
            </Stack>
          )}
        </Box>
      )}
    </>
  );
};

export default PageSummaryBar;
