'use client';

import CardHeader from '@mui/material/CardHeader';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export { default as AppListCard } from './AppListCard';

// ─── AppListCardHeader ────────────────────────────────────────────────────────

export interface ListSummaryItem {
  label: string;
  value: number | string;
}

interface AppListCardHeaderProps {
  id?: string;
  title: string;
  /** ให้หัวข้อเป็น heading จริงเมื่อ component นี้เป็นหัวข้อหลักของหน้า */
  titleComponent?: 'h1' | 'h2' | 'span';
  count?: number;
  countUnit?: string;
  summaryItems?: ListSummaryItem[];
}

const formatValue = (value: number | string) => (typeof value === 'number' ? value.toLocaleString('th-TH') : value);

export const AppListCardHeader = ({
  id,
  title,
  titleComponent = 'span',
  count,
  countUnit = 'รายการ',
  summaryItems = [],
}: AppListCardHeaderProps) => {
  const facts = [
    ...(count ? [{ label: 'ทั้งหมด', text: `ทั้งหมด ${formatValue(count)} ${countUnit}` }] : []),
    ...summaryItems.map((item) => ({ label: item.label, text: `${item.label} ${formatValue(item.value)}` })),
  ];

  return (
    <CardHeader
      id={id}
      sx={{ px: { xs: 3, sm: 4, lg: 5 }, pt: { xs: 3, sm: 4 }, pb: { xs: 2, sm: 3 } }}
      title={title}
      subheader={
        facts.length > 0 && (
          <Stack direction='row' useFlexGap sx={{ flexWrap: 'wrap', columnGap: 4, rowGap: 1, mt: 1 }}>
            {facts.map((fact) => (
              <Typography key={fact.label} variant='body2' sx={{ fontVariantNumeric: 'tabular-nums' }}>
                {fact.text}
              </Typography>
            ))}
          </Stack>
        )
      }
      slotProps={{
        title: { variant: 'h5', component: titleComponent, id: id ? `${id}-title` : undefined },
        subheader: { component: 'div' },
      }}
    />
  );
};
