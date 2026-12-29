'use client';

import { CircleCheck, CircleMinus, CircleX, Clock, Info, Tag } from 'lucide-react';
import Chip from '@mui/material/Chip';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import type { ReactElement, CSSProperties, ReactNode } from 'react';
import type { ThemeColor } from '@/@core/layouts/types';

export type StatusTone = ThemeColor | 'neutral' | 'default';
interface StatusBadgeProps {
  tone: StatusTone;
  label: ReactNode;
  id?: string;
  icon?: ReactElement;
  mt?: number;
  ml?: number;
  mr?: number;
  compact?: boolean;
  style?: CSSProperties;
  'aria-hidden'?: boolean | 'true';
}

const neutral = { icon: CircleMinus, light: ['#F1F5F9', '#475569'], dark: ['#303A49', '#D0DAE7'] };
const tones = {
  success: { icon: CircleCheck, light: ['#ECFDF5', '#047857'], dark: ['#133D32', '#83E8BC'] },
  warning: { icon: Clock, light: ['#FFF7ED', '#B45309'], dark: ['#402D19', '#FFD08C'] },
  error: { icon: CircleX, light: ['#FFF1F2', '#BE123C'], dark: ['#48232D', '#FDA4AF'] },
  info: { icon: Info, light: ['#EFF6FF', '#1D4ED8'], dark: ['#183353', '#A6D1FF'] },
  primary: { icon: Tag, light: ['#EAF4FF', '#075DA4'], dark: ['#143957', '#ACDCFF'] },
  secondary: { icon: Tag, light: ['#F5F3FF', '#6D28D9'], dark: ['#352953', '#D6BCFF'] },
  neutral,
  default: neutral,
  other: neutral,
};

/** แสดงสถานะด้วยสีและไอคอน โดยใช้ label เป็นข้อความสำหรับ screen reader */
const StatusBadge = ({
  tone,
  label,
  id,
  icon,
  mt,
  ml,
  mr,
  compact = false,
  style,
  'aria-hidden': hidden,
}: StatusBadgeProps) => {
  const { icon: Icon, light, dark } = tones[tone] ?? neutral;
  return (
    <Chip
      id={id}
      style={style}
      aria-hidden={hidden}
      size='small'
      label={label}
      icon={<span aria-hidden='true'>{icon ?? <Icon />}</span>}
      sx={(theme) => ({
        mt,
        ml,
        mr,
        height: compact ? 20 : 26,
        border: 0,
        borderRadius: SHAPE_TOKENS.full,
        fontSize: compact ? '0.75rem' : '0.8125rem',
        fontWeight: 500,
        '&&': {
          backgroundColor: light[0],
          color: light[1],
          ...theme.applyStyles('dark', { backgroundColor: dark[0], color: dark[1] }),
        },
        '& .MuiChip-icon': {
          display: 'inline-flex',
          color: 'inherit',
          ml: compact ? '6px' : '10px',
          mr: 0,
          '& svg': { width: compact ? 12 : 15, height: compact ? 12 : 15 },
        },
        '& .MuiChip-label': { pl: '6px', pr: '10px' },
      })}
    />
  );
};
export default StatusBadge;
