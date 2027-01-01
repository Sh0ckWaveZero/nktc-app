'use client';

import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import type { ReactNode } from 'react';

import Link from 'next/link';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import CustomAvatar from '@/@core/components/mui/avatar';
import StatItem from '@/@core/components/stat-item';
import type { ThemeColor } from '@/@core/layouts/types';

export interface PageStat {
  label: string;
  value: number | string;
  icon: ReactNode;
  color: ThemeColor;
  isLoading?: boolean;
}

export interface PageBreadcrumbItem {
  label: string;
  href?: string;
}

export interface PageAvatar {
  src?: string | null;
  alt: string;
  fallback?: ReactNode;
}

export type PageChipColor = 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';

export interface PageChip {
  label: string;
  color?: PageChipColor;
}

interface PageHeaderBaseProps {
  id?: string;
  title: string;
  color?: ThemeColor;
  /** ลำดับเส้นทางเหนือหัวข้อ รายการสุดท้ายจะไม่เป็นลิงก์ */
  breadcrumb?: PageBreadcrumbItem[];
  /** รูปประจำหน้าแทนกรอบไอคอนสี เมื่อไม่มี src จะแสดง fallback บนกรอบสีเทา */
  avatar?: PageAvatar;
  /** ป้ายสถานะต่อท้ายชื่อหน้า ตัดคำเป็นบรรทัดใหม่บนจอแคบได้ */
  chip?: PageChip;
  /** ข้อมูลสั้นใต้หัวข้อ ค่าที่ว่างจะไม่แสดง */
  facts?: (string | false | null | undefined)[];
  /** ปุ่มของหน้า อยู่ขวาบนจอกว้าง และเต็มความกว้างบนมือถือ */
  actions?: ReactNode;
  stats?: PageStat[];
  /** แสดงโครงแทนข้อมูลย่อและตัวเลขสถิติ เพื่อไม่ให้เห็นเลข 0 ก่อนข้อมูลมา */
  isLoading?: boolean;
}

interface PageHeaderIconProps extends PageHeaderBaseProps {
  icon: ReactNode;
  avatar?: never;
}

interface PageHeaderAvatarProps extends PageHeaderBaseProps {
  avatar: PageAvatar;
  icon?: never;
}

type PageHeaderProps = PageHeaderIconProps | PageHeaderAvatarProps;

const HeaderBreadcrumbs = ({ id, items }: { id?: string; items: PageBreadcrumbItem[] }) => {
  if (items.length === 0) return null;

  return (
    <Breadcrumbs aria-label='เส้นทาง' maxItems={3} itemsBeforeCollapse={1} itemsAfterCollapse={1} sx={{ mb: 1.5 }}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const itemKey = `${item.href ?? 'current'}:${item.label}`;
        if (!isLast && item.href) {
          return (
            <Typography
              key={itemKey}
              id={id ? `${id}-breadcrumb-${index}` : undefined}
              component={Link}
              href={item.href}
              color='text.secondary'
              sx={{ display: 'inline-flex', alignItems: 'center', minHeight: 24, textDecoration: 'none' }}
            >
              {item.label}
            </Typography>
          );
        }
        return (
          <Typography
            key={itemKey}
            id={id ? `${id}-breadcrumb-${index}` : undefined}
            color='text.primary'
            sx={{ fontWeight: 500 }}
          >
            {item.label}
          </Typography>
        );
      })}
    </Breadcrumbs>
  );
};

const HeaderMark = ({ avatar, icon, color }: { avatar?: PageAvatar; icon?: ReactNode; color: ThemeColor }) => {
  if (!avatar) {
    return (
      <CustomAvatar
        aria-hidden
        variant='rounded'
        color={color}
        sx={{ width: { xs: 36, sm: 40 }, height: { xs: 36, sm: 40 } }}
      >
        {icon}
      </CustomAvatar>
    );
  }

  return (
    <CustomAvatar
      variant='rounded'
      alt={avatar.alt}
      src={avatar.src || undefined}
      sx={{
        width: { xs: 56, sm: 72 },
        height: { xs: 56, sm: 72 },
        flexShrink: 0,
        ...(!avatar.src && {
          bgcolor: 'action.hover',
          color: 'text.secondary',
          fontWeight: 600,
          fontSize: '1.375rem',
        }),
      }}
    >
      {avatar.src ? null : avatar.fallback}
    </CustomAvatar>
  );
};

const HeaderStats = ({ stats, isLoading }: { stats: PageStat[]; isLoading: boolean }) => {
  if (stats.length === 0) return null;

  return (
    <Card
      sx={{
        p: { xs: 3, sm: 4 },
        display: 'grid',
        gap: 3,
        gridTemplateColumns: {
          xs: 'repeat(2, minmax(0, 1fr))',
          [stats.length <= 3 ? 'sm' : 'md']: `repeat(${stats.length}, minmax(0, 1fr))`,
        },
      }}
    >
      {stats.map((stat) => (
        <StatItem key={stat.label} {...stat} isLoading={isLoading || stat.isLoading} />
      ))}
    </Card>
  );
};

/** ส่วนหัวมาตรฐานของหน้า breadcrumb ไอคอนหรือรูป หัวข้อ ป้ายสถานะ ข้อมูลย่อ ปุ่ม และแถวสถิติ */
const PageHeader = ({
  id,
  title,
  icon,
  avatar,
  color = 'primary',
  breadcrumb = [],
  chip,
  facts = [],
  actions,
  stats = [],
  isLoading = false,
}: PageHeaderProps) => {
  const visibleFacts = facts.filter((fact): fact is string => Boolean(fact));

  return (
    <Stack id={id} component='header' sx={{ gap: { xs: 3, md: 4 } }}>
      <HeaderBreadcrumbs id={id} items={breadcrumb} />
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 3, rowGap: 2 }}>
        <HeaderMark avatar={avatar} icon={icon} color={color} />
        <Box sx={{ flex: '1 1 0', minWidth: 0 }}>
          <Stack
            direction='row'
            useFlexGap
            sx={{ flexWrap: 'wrap', alignItems: 'center', columnGap: 1.5, rowGap: 0.5 }}
          >
            <Typography id={id && `${id}-title`} component='h1' variant='h6' sx={{ lineHeight: 1.35 }}>
              {title}
            </Typography>
            {chip && (
              <StatusBadge id={id ? `${id}-status` : undefined} label={chip.label} tone={chip.color ?? 'default'} />
            )}
          </Stack>
          {isLoading && facts.length > 0 && (
            <Typography variant='body2' component='div' aria-hidden>
              <Skeleton width={180} sx={{ maxWidth: '100%' }} />
            </Typography>
          )}
          {!isLoading && visibleFacts.length > 0 && (
            <Stack direction='row' useFlexGap sx={{ flexWrap: 'wrap', columnGap: 4 }}>
              {visibleFacts.map((fact) => (
                <Typography key={fact} variant='body2'>
                  {fact}
                </Typography>
              ))}
            </Stack>
          )}
        </Box>
        {actions && (
          <Stack
            direction='row'
            useFlexGap
            sx={{
              flexShrink: 0,
              flexWrap: { xs: 'wrap', sm: 'nowrap' },
              gap: 1.5,
              width: { xs: '100%', sm: 'auto' },
              // An action the role may not use renders nothing
              '&:empty': { display: 'none' },
              '& > .MuiButton-root': { whiteSpace: 'nowrap', flex: { xs: '1 1 auto', sm: '0 0 auto' } },
            }}
          >
            {actions}
          </Stack>
        )}
      </Box>
      <HeaderStats stats={stats} isLoading={isLoading} />
    </Stack>
  );
};

export default PageHeader;
