'use client';

import type { ReactNode } from 'react';
import { Box, Chip, Typography } from '@mui/material';

import FallbackSpinner from '@/@core/components/spinner';
import RenderAvatar from '@/@core/components/avatar';
import { TableCellCustom, TableCellHeaderCustom, TableRowCustom } from '@/@core/components/mui/table';
import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';

const LAST_ROW_SX = { borderBottom: 'none' };

export const CheckInHeaderLabel = ({ children }: { children: ReactNode }) => (
  <Typography
    sx={{
      fontWeight: FONT_WEIGHTS.medium,
      fontSize: TYPE_SCALE.label.size,
      color: 'text.primary',
    }}
  >
    {children}
  </Typography>
);

interface SelectAllHeaderCellProps {
  cellId: string;
  contentId: string;
  label: string;
  disabled: boolean;
  /** The select-all checkbox. */
  children: ReactNode;
  onSelectAll: () => void;
}

export const SelectAllHeaderCell = ({
  cellId,
  contentId,
  label,
  disabled,
  children,
  onSelectAll,
}: SelectAllHeaderCellProps) => (
  <TableCellHeaderCustom
    id={cellId}
    align='right'
    sx={{
      minWidth: 110,
      cursor: disabled ? 'default' : 'pointer',
    }}
    onClick={() => !disabled && onSelectAll()}
  >
    <Box id={contentId} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5 }}>
      <CheckInHeaderLabel>{label}</CheckInHeaderLabel>
      {children}
    </Box>
  </TableCellHeaderCustom>
);

interface StudentNameCellProps {
  id: string;
  isLastRow: boolean;
  avatarRow: object;
  fullName: string;
  studentId: string;
}

export const StudentNameCell = ({ id, isLastRow, avatarRow, fullName, studentId }: StudentNameCellProps) => (
  <TableCellCustom id={id} isLastRow={isLastRow} sx={{ minWidth: 220, ...(isLastRow && LAST_ROW_SX) }}>
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      <RenderAvatar row={avatarRow} />
      <Box sx={{ display: 'flex', alignItems: 'flex-start', flexDirection: 'column' }}>
        <Typography
          noWrap
          variant='body1'
          sx={{
            fontWeight: FONT_WEIGHTS.semibold,
            color: 'text.primary',
            textDecoration: 'none',
            fontSize: TYPE_SCALE.body.size,
          }}
        >
          {fullName}
        </Typography>
        <Typography
          noWrap
          variant='body2'
          sx={{
            textDecoration: 'none',
            fontSize: TYPE_SCALE.label.size,
            color: 'text.secondary',
          }}
        >
          @{studentId}
        </Typography>
      </Box>
    </Box>
  </TableCellCustom>
);

interface StatusCheckboxCellProps {
  id: string;
  isLastRow: boolean;
  disabled: boolean;
  /** The checkbox. */
  children: ReactNode;
  onToggle: () => void;
}

export const StatusCheckboxCell = ({ id, isLastRow, disabled, children, onToggle }: StatusCheckboxCellProps) => (
  <TableCellCustom
    id={id}
    align='right'
    isLastRow={isLastRow}
    sx={{
      minWidth: 110,
      cursor: disabled ? 'default' : 'pointer',
      paddingRight: 2.85,
      ...(isLastRow && LAST_ROW_SX),
    }}
    onClick={() => !disabled && onToggle()}
  >
    {children}
  </TableCellCustom>
);

export interface CheckInStatusColumn {
  field: string;
  label: string;
  color: 'success' | 'error' | 'info' | 'warning' | 'secondary';
  status: string;
}

interface StudentStatusCellProps {
  cellId: string;
  chipId: string;
  isLastRow: boolean;
  /** The column the student is ticked in, if any. */
  column: CheckInStatusColumn | undefined;
}

export const StudentStatusCell = ({ cellId, chipId, isLastRow, column }: StudentStatusCellProps) => (
  <TableCellCustom
    id={cellId}
    align='center'
    isLastRow={isLastRow}
    sx={{ minWidth: 110, ...(isLastRow && LAST_ROW_SX) }}
  >
    <Chip
      id={chipId}
      label={column?.status ?? 'ยังไม่เช็ค'}
      color={column?.color ?? 'default'}
      size='small'
      sx={{
        fontSize: TYPE_SCALE.label.size,
        height: 'auto',
        '& .MuiChip-label': {
          px: 1,
          py: 0.5,
        },
      }}
    />
  </TableCellCustom>
);

interface CheckInTableMessageRowProps {
  /** `<idPrefix>-row` and `<idPrefix>-cell` become the ids. */
  idPrefix: string;
  colSpan: number;
  children?: ReactNode;
}

/** A row that fills the table while it has no students to show; a spinner by default. */
export const CheckInTableMessageRow = ({
  idPrefix,
  colSpan,
  children = <FallbackSpinner compact />,
}: CheckInTableMessageRowProps) => (
  <TableRowCustom id={`${idPrefix}-row`}>
    <TableCellCustom id={`${idPrefix}-cell`} colSpan={colSpan} align='center' sx={{ height: 400 }}>
      {children}
    </TableCellCustom>
  </TableRowCustom>
);
