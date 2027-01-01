'use client';

import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import { useState } from 'react';
import { Box, Button, ButtonBase, Card, Skeleton, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';

import { CasinoOutlined, HowToRegOutlined } from '@/@core/components/icon/lucide';
import SegmentedFilter from '@/@core/components/list-page/SegmentedFilter';
import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

import type { CheckInRow, CheckInStatusColumn } from './CheckInStatusGrid';
import StudentName from './StudentName';
import { hasUnsavedCheckIn } from './unsaved-check-in';

interface CheckInStudentListProps {
  /** Starts every id in the list. */
  idPrefix: string;
  rows: CheckInRow[];
  /** The first status is the one "everyone left" gets. */
  statuses: CheckInStatusColumn[];
  checkedIds: Record<string, ReadonlySet<string>>;
  loading: boolean;
  /** Lets the teacher call the students that are left in a random order. */
  canPickRandom?: boolean;
  onToggle: (field: string, studentId: string) => void;
}

interface StatusButtonProps {
  id: string;
  status: CheckInStatusColumn;
  studentName: string;
  isSelected: boolean;
  isStacked: boolean;
  onClick: () => void;
}

const StatusButton = ({ id, status, studentName, isSelected, isStacked, onClick }: StatusButtonProps) => {
  const { label, color, icon: Icon } = status;

  return (
    <ButtonBase
      id={id}
      aria-pressed={isSelected}
      aria-label={`${label}: ${studentName}`}
      onClick={onClick}
      sx={(theme) => ({
        flexDirection: isStacked ? 'column' : 'row',
        gap: isStacked ? 0.5 : 1.5,
        minWidth: 0,
        minHeight: isStacked ? 52 : 44,
        border: 1,
        borderColor: isSelected ? `${color}.main` : 'divider',
        borderRadius: SHAPE_TOKENS.control,
        color: isSelected ? `${color}.contrastText` : 'text.secondary',
        backgroundColor: isSelected ? `${color}.main` : 'transparent',
        fontFamily: 'inherit',
        fontSize: isStacked ? TYPE_SCALE.caption.size : TYPE_SCALE.label.size,
        fontWeight: FONT_WEIGHTS.medium,
        whiteSpace: 'nowrap',
        '& svg': { fontSize: 18 },
        '&:active': { backgroundColor: isSelected ? undefined : alpha(theme.palette[color].main, 0.12) },
        '&.Mui-focusVisible': { outline: 2, outlineColor: 'primary.main', outlineOffset: 2 },
      })}
    >
      <Icon />
      {label}
    </ButtonBase>
  );
};

/** Avoids the current student as long as someone else is left. */
const pickRandomId = (students: CheckInRow[], currentId: string | null) => {
  const others = students.filter(({ id }) => id !== currentId);
  const pool = others.length > 0 ? others : students;
  return pool[Math.floor(Math.random() * pool.length)].id;
};

type StudentFilter = 'all' | 'pending';

interface StudentRowProps extends Pick<CheckInStudentListProps, 'idPrefix' | 'statuses' | 'onToggle'> {
  row: CheckInRow;
  status: CheckInStatusColumn | undefined;
  hasUnsavedWork: boolean;
}

const StudentRow = ({ idPrefix, row, status, statuses, hasUnsavedWork, onToggle }: StudentRowProps) => {
  return (
    <Box id={`${idPrefix}-student-${row.id}`} role='listitem' sx={{ p: 3, borderTop: 1, borderColor: 'divider' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
        <StudentName row={row} hasUnsavedWork={hasUnsavedWork} />
        {row.isLocked && (
          <StatusBadge
            id={`${idPrefix}-status-${row.id}`}
            label={status?.status ?? row.lockedLabel ?? 'ยังไม่เช็ค'}
            tone={status?.color ?? 'default'}
          />
        )}
      </Box>
      {!row.isLocked && (
        <Box
          role='group'
          aria-label={`สถานะของ ${row.fullName}`}
          sx={{
            display: 'grid',
            gridTemplateColumns: `repeat(${statuses.length}, minmax(0, 1fr))`,
            gap: 1.5,
            mt: 2.5,
          }}
        >
          {statuses.map((option) => (
            <StatusButton
              key={option.field}
              id={`${idPrefix}-${option.field}-${row.id}`}
              status={option}
              studentName={row.fullName}
              isSelected={option === status}
              isStacked={statuses.length > 3}
              onClick={() => onToggle(option.field, row.id)}
            />
          ))}
        </Box>
      )}
    </Box>
  );
};

interface CheckInToolsProps extends Pick<CheckInStudentListProps, 'idPrefix' | 'onToggle'> {
  total: number;
  checkable: CheckInRow[];
  pending: CheckInRow[];
  defaultStatus: CheckInStatusColumn;
  filter: StudentFilter;
  onFilterChange: (filter: StudentFilter) => void;
  hasPicked: boolean;
  /** Left out when students cannot be called at random. */
  onPickRandom?: () => void;
}

/** Progress, the button for everyone left, the filter and the random pick. */
const CheckInTools = ({
  idPrefix,
  total,
  checkable,
  pending,
  defaultStatus,
  filter,
  onFilterChange,
  hasPicked,
  onPickRandom,
  onToggle,
}: CheckInToolsProps) => (
  <>
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
      <Typography
        id={`${idPrefix}-progress`}
        aria-live='polite'
        sx={{ fontSize: TYPE_SCALE.body.size, fontWeight: FONT_WEIGHTS.medium }}
      >
        เช็คแล้ว {checkable.length - pending.length}/{checkable.length} คน
      </Typography>
      {pending.length > 0 && (
        <Button
          id={`${idPrefix}-fill-pending`}
          size='small'
          variant='outlined'
          color={defaultStatus.color}
          startIcon={<HowToRegOutlined />}
          onClick={() => pending.forEach(({ id }) => onToggle(defaultStatus.field, id))}
          sx={{ minHeight: 44, whiteSpace: 'nowrap' }}
        >
          {pending.length === checkable.length ? `${defaultStatus.label}ทุกคน` : `ที่เหลือ${defaultStatus.label}`}
        </Button>
      )}
    </Box>
    <SegmentedFilter
      id={`${idPrefix}-student-filter`}
      label='กรองรายชื่อนักเรียน'
      options={[
        { value: 'all', label: 'ทั้งหมด', count: total },
        { value: 'pending', label: 'รอเช็ค', count: pending.length },
      ]}
      value={filter}
      onChange={onFilterChange}
    />
    {onPickRandom && pending.length > 0 && (
      <Button
        id={`${idPrefix}-random-student`}
        color='inherit'
        variant='outlined'
        startIcon={<CasinoOutlined />}
        onClick={onPickRandom}
        sx={{ minHeight: 44 }}
      >
        {hasPicked ? 'สุ่มคนถัดไป' : 'สุ่มเรียกชื่อ'}
      </Button>
    )}
  </>
);

/** The phone view of the attendance table: every student with one labelled button per status. */
const CheckInStudentList = ({
  idPrefix,
  rows,
  statuses,
  checkedIds,
  loading,
  canPickRandom = false,
  onToggle,
}: CheckInStudentListProps) => {
  const [filter, setFilter] = useState<StudentFilter>('all');
  const [pickedId, setPickedId] = useState<string | null>(null);

  if (loading) {
    return (
      <Stack id={`${idPrefix}-students-list-loading`} spacing={2} aria-busy>
        {[0, 1, 2].map((key) => (
          <Skeleton key={key} variant='rounded' height={120} />
        ))}
      </Stack>
    );
  }

  if (rows.length === 0) {
    return (
      <Card id={`${idPrefix}-students-list`} sx={{ p: 6, textAlign: 'center', color: 'text.secondary' }}>
        ไม่พบนักเรียนในห้องเรียนนี้
      </Card>
    );
  }

  const getStatus = (row: CheckInRow) => statuses.find(({ field }) => checkedIds[field].has(row.id));
  const hasUnsavedWork = hasUnsavedCheckIn(rows, checkedIds);
  const checkable = rows.filter((row) => !row.isLocked);
  const pending = checkable.filter((row) => !getStatus(row));
  const isLocked = checkable.length === 0;
  const [defaultStatus] = statuses;

  const picked = checkable.find(({ id }) => id === pickedId);
  const listed = (filter === 'pending' && !isLocked ? pending : rows).filter((row) => row !== picked);
  const counts = statuses
    .map((status) => ({ ...status, count: checkedIds[status.field].size }))
    .filter(({ count }) => count > 0);

  const renderRow = (row: CheckInRow) => (
    <StudentRow
      key={row.id}
      idPrefix={idPrefix}
      row={row}
      status={getStatus(row)}
      statuses={statuses}
      hasUnsavedWork={hasUnsavedWork}
      onToggle={onToggle}
    />
  );

  return (
    // The room below keeps the last student clear of the save bar.
    <Card id={`${idPrefix}-students-list`} sx={{ mb: isLocked ? 0 : 26 }}>
      <Stack spacing={3} sx={{ p: 3 }}>
        {!isLocked && (
          <CheckInTools
            idPrefix={idPrefix}
            total={rows.length}
            checkable={checkable}
            pending={pending}
            defaultStatus={defaultStatus}
            filter={filter}
            onFilterChange={setFilter}
            hasPicked={Boolean(picked)}
            onPickRandom={canPickRandom ? () => setPickedId(pickRandomId(pending, pickedId)) : undefined}
            onToggle={onToggle}
          />
        )}
        {pending.length === 0 && counts.length > 0 && (
          <Box id={`${idPrefix}-counts`} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
            {counts.map(({ field, status, color, count }) => (
              <StatusBadge key={field} tone={color} label={`${status} ${count} คน`} />
            ))}
          </Box>
        )}
      </Stack>

      {picked && (
        <Box role='list' aria-label='นักเรียนที่สุ่มได้' aria-live='polite' sx={{ backgroundColor: 'action.hover' }}>
          {renderRow(picked)}
        </Box>
      )}

      <Box role='list' aria-label='รายชื่อนักเรียน'>
        {listed.map(renderRow)}
      </Box>
      {filter === 'pending' && !isLocked && pending.length === 0 && (
        <Typography sx={{ p: 6, borderTop: 1, borderColor: 'divider', textAlign: 'center', color: 'text.secondary' }}>
          เช็คครบทุกคนแล้ว
        </Typography>
      )}
    </Card>
  );
};

export default CheckInStudentList;
