import type { ReactNode } from 'react';
import { Clock3 } from 'lucide-react';
import { Box, Button, Chip, LinearProgress, Tooltip, Typography } from '@mui/material';
import { alpha, darken } from '@mui/material/styles';
import { visuallyHidden } from '@mui/utils';

import { ChevronDown } from '@/@core/components/icon/lucide';
import type { CheckInClassroom } from '@/types/apps/reportCheckIn';
import { formatLongDateThai } from '@/utils/datetime';
import {
  getStatuses,
  numberFormat,
  percentFormat,
  rowStyle,
  STATUS_STYLE,
  type EntrySelection,
  type StatusKey,
} from './report-config';

interface AttendanceRowProps {
  onSelect?: (selection: EntrySelection) => void;
  isActivity: boolean;
  unit: string;
  label: string;
  rooms: CheckInClassroom[];
  showPercent: boolean;
  expandable?: boolean;
  classroom?: CheckInClassroom;
}

const getTeacherName = (classroom: CheckInClassroom): string | undefined => {
  const account = classroom.checkInBy?.account;
  return account
    ? [account.title, account.firstName, account.lastName].filter(Boolean).join(' ')
    : classroom.checkInBy?.username;
};

const RoomStatus = ({ classroom, unit }: { classroom: CheckInClassroom; unit: string }) => {
  if (!classroom.checkInDate) {
    return (
      <Chip
        size='small'
        icon={<Clock3 aria-hidden size={14} />}
        label='ยังไม่ได้เช็กชื่อ'
        sx={{
          mt: 0.75,
          fontWeight: 500,
          bgcolor: (theme) => alpha(theme.palette.warning.main, 0.13),
          color: (theme) =>
            theme.palette.mode === 'dark' ? theme.palette.warning.light : darken(theme.palette.warning.dark, 0.35),
          '& .MuiChip-icon': { color: 'inherit', ml: 1 },
        }}
      />
    );
  }
  const teacher = unit === 'คน' ? getTeacherName(classroom) : undefined;
  return teacher ? (
    <Typography variant='body2' color='text.secondary'>
      {teacher}
    </Typography>
  ) : null;
};

const RoomNotes = ({ classroom }: { classroom: CheckInClassroom }) => {
  const notes = classroom.noteEntries?.length
    ? classroom.noteEntries
    : [{ date: classroom.checkInDate, note: classroom.note }];
  return notes.map(({ date, note }) =>
    note?.trim() ? (
      <Typography key={date + ':' + note} variant='body2' sx={{ overflowWrap: 'anywhere' }}>
        {date ? formatLongDateThai(date) : 'หมายเหตุ'} {note.trim()}
      </Typography>
    ) : null,
  );
};

interface StatusCellProps extends Pick<
  AttendanceRowProps,
  'label' | 'unit' | 'showPercent' | 'classroom' | 'onSelect'
> {
  status: StatusKey;
  title: string;
  count: number;
  total: number;
}

const StatusValue = ({
  status,
  title,
  count,
  total,
  label,
  unit,
  showPercent,
  classroom,
  onSelect,
}: StatusCellProps) => {
  const fontSize = showPercent ? { xs: 12, sm: 14 } : 15;
  const text = showPercent ? percentFormat.format(total ? count / total : 0) : numberFormat.format(count);
  if (classroom && count > 0 && onSelect) {
    return (
      <Button
        aria-label={'ดูรายชื่อ ' + label + ' ' + title + ' ' + count + ' ' + unit}
        onClick={() => onSelect({ classroomId: classroom.id, label, status, title })}
        sx={{
          minWidth: 0,
          width: '100%',
          px: 0,
          fontSize,
          fontWeight: 600,
          textDecoration: 'underline',
          textUnderlineOffset: '3px',
        }}
      >
        {text}
      </Button>
    );
  }
  return (
    <Typography
      sx={{ fontWeight: 600, fontSize: showPercent ? fontSize : undefined }}
      color={status === 'absent' && count ? 'error.dark' : 'text.primary'}
    >
      {!showPercent && (
        <Box component='span' sx={visuallyHidden}>
          {title}{' '}
        </Box>
      )}
      {total ? text : null}
    </Typography>
  );
};

const StatusBar = ({ status, title, count, total, label, unit }: StatusCellProps) => {
  const tone = STATUS_STYLE[status][1];
  const percent = percentFormat.format(count / total);
  return (
    <Tooltip arrow title={title + ' ' + numberFormat.format(count) + ' ' + unit + ' (' + percent + ')'}>
      <LinearProgress
        variant='determinate'
        color={tone}
        value={(count / total) * 100}
        aria-label={`${label} ${title}`}
        aria-valuetext={percent}
        sx={{
          mt: 1,
          mx: 'auto',
          width: '84%',
          height: 6,
          borderRadius: 3,
          bgcolor: (theme) => alpha(theme.palette[tone].main, 0.14),
          '& .MuiLinearProgress-bar': { borderRadius: 3 },
        }}
      />
    </Tooltip>
  );
};

export const StatusCell = (props: StatusCellProps) => (
  <Box sx={{ textAlign: 'center' }}>
    <Typography aria-hidden='true' variant='caption' sx={{ display: { md: 'none' } }} color='text.secondary'>
      {props.title}
    </Typography>
    <StatusValue {...props} />
    {props.showPercent && props.total > 0 && <StatusBar {...props} />}
  </Box>
);

/** หนึ่งแถวของตาราง เป็นได้ทั้งยอดรวมของกลุ่มและห้องเรียน */
export const AttendanceRow = ({
  label,
  rooms,
  expandable,
  classroom,
  showPercent,
  unit,
  isActivity,
  onSelect,
}: AttendanceRowProps) => {
  const total = rooms.reduce((sum, room) => sum + room.total, 0);
  const totalText = total > 0 ? numberFormat.format(total) : null;
  return (
    <Box sx={rowStyle(isActivity)}>
      <Box
        sx={{
          gridColumn: { xs: '1 / -1', md: 'auto' },
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          pr: 1,
          pl: classroom ? 7 : 1,
        }}
      >
        {expandable && <ChevronDown fontSize='small' />}
        <RowLabel
          label={label}
          rooms={rooms}
          classroom={classroom}
          unit={unit}
          isActivity={isActivity}
          isGroup={Boolean(expandable)}
        />
        {totalText && (
          <Typography variant='body2' sx={{ ml: 'auto', whiteSpace: 'nowrap' }}>
            รวม {totalText} {unit}
          </Typography>
        )}
      </Box>
      {getStatuses(isActivity).map(([key, title]) => (
        <StatusCell
          key={key}
          status={key}
          title={title}
          count={rooms.reduce((sum, room) => sum + room[key], 0)}
          total={total}
          label={label}
          unit={unit}
          showPercent={showPercent}
          classroom={classroom}
          onSelect={onSelect}
        />
      ))}
    </Box>
  );
};

interface RowLabelProps extends Pick<AttendanceRowProps, 'label' | 'rooms' | 'classroom' | 'unit' | 'isActivity'> {
  isGroup: boolean;
}

export const RowLabel = ({ label, rooms, classroom, unit, isActivity, isGroup }: RowLabelProps) => (
  <Box>
    <Typography sx={{ fontWeight: isGroup ? 600 : 500, overflowWrap: 'anywhere' }}>{label}</Typography>
    {classroom ? (
      <RoomStatus classroom={classroom} unit={unit} />
    ) : (
      <Typography variant='body2' color='text.secondary'>
        เช็กชื่อแล้ว {rooms.filter((room) => room.checkInDate).length} จาก {rooms.length} ห้อง
      </Typography>
    )}
    {isActivity && classroom && <RoomNotes classroom={classroom} />}
  </Box>
);

interface AttendanceGroupProps extends AttendanceRowProps {
  open: boolean;
  nested?: boolean;
  onToggle: () => void;
  children: ReactNode;
}

/** กลุ่มที่ย่อขยายได้ ใช้กับชั้นปีและแผนก */
export const AttendanceGroup = ({ open, nested, onToggle, children, ...row }: AttendanceGroupProps) => (
  <Box
    component='details'
    open={open}
    sx={{ borderTop: 1, borderColor: 'divider', '&[open] > summary svg': { transform: 'rotate(180deg)' } }}
  >
    <Box
      component='summary'
      aria-expanded={open}
      onClick={(event) => {
        event.preventDefault();
        onToggle();
      }}
      sx={{
        cursor: 'pointer',
        listStyle: 'none',
        bgcolor: nested ? 'background.paper' : 'action.selected',
        '&::-webkit-details-marker': { display: 'none' },
        '&:hover': { bgcolor: 'action.hover' },
        '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 },
        '& > div > div:first-of-type': { pl: nested ? 4 : 1 },
      }}
    >
      <AttendanceRow {...row} expandable />
    </Box>
    {open && children}
  </Box>
);
