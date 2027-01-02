import Box from '@mui/material/Box';
import { alpha, type Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { addDays, eachDayOfInterval, format, parseISO } from 'date-fns';
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';

import { formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import { textShade } from '@/@core/theme/textShade';

import { LEVEL_MINIMUMS, getMonthLabels, type LoginDay } from './login-days';

type CellLook = Pick<LoginDay, 'level' | 'isFailedOnly'>;

// Fixed steps, so the same green means the same amount of use for every teacher
const LEVEL_OPACITY = [0, 0.2, 0.45, 0.7, 1];
const LEVELS = LEVEL_OPACITY.map((_, level) => level);

const getCellColors =
  ({ level, isFailedOnly }: CellLook) =>
  (theme: Theme) => {
    if (isFailedOnly) return { bgcolor: alpha(theme.palette.error.main, 0.3), borderColor: theme.palette.error.main };
    if (level === 0) return { bgcolor: 'action.hover', borderColor: 'divider' };
    // On a dark surface more use has to look brighter, which the main green is too dim for
    const green = theme.palette.mode === 'dark' ? textShade(theme.palette, 'success') : theme.palette.success.main;
    return {
      bgcolor: alpha(green, LEVEL_OPACITY[level]),
      borderColor: alpha(green, Math.max(LEVEL_OPACITY[level], 0.4)),
    };
  };

const describeLevel = (level: number) => {
  if (level === 0) return 'ไม่มีบันทึก';
  const next = LEVEL_MINIMUMS[level];
  return next === undefined ? `${LEVEL_MINIMUMS[level - 1]} ครั้งขึ้นไป` : `${LEVEL_MINIMUMS[level - 1]}-${next - 1} ครั้ง`;
};

const Swatch = (look: CellLook) => (
  <Box
    component='span'
    sx={[
      {
        display: 'block',
        width: 14,
        height: 14,
        border: 1,
        borderRadius: 'calc(var(--shape-control, 6px) * 0.5)',
      },
      getCellColors(look),
    ]}
  />
);

const formatTime = (value: string) =>
  new Date(value).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Bangkok' });

const describeDay = ({ date, logins, actionCount, failedCount }: LoginDay) =>
  [
    formatThaiDate(parseISO(date)),
    logins.length > 0 && `เข้าใช้ ${logins.length} ครั้ง เวลา ${logins.map(formatTime).join(', ')}`,
    actionCount > 0 && `ทำรายการ ${actionCount} ครั้ง`,
    failedCount > 0 && `เข้าไม่สำเร็จ ${failedCount} ครั้ง`,
    logins.length + actionCount + failedCount === 0 && 'ไม่มีบันทึก',
  ]
    .filter(Boolean)
    .join(' ');

const DAYS_PER_WEEK = 7;
const CELL_SIZE = '16px';
const GAP = '3px';
const WEEKDAY_LABELS = ['', 'จ.', '', 'พ.', '', 'ศ.', ''];
const KEY_STEPS: Record<string, number> = {
  ArrowUp: -1,
  ArrowDown: 1,
  ArrowLeft: -DAYS_PER_WEEK,
  ArrowRight: DAYS_PER_WEEK,
  Home: -Infinity,
  End: Infinity,
};

/** หนึ่งช่องต่อหนึ่งวัน หนึ่งคอลัมน์ต่อหนึ่งสัปดาห์ ชี้ แตะ หรือใช้ปุ่มลูกศรเพื่อดูรายละเอียดของวันนั้น */
interface LoginDayGridProps {
  days: LoginDay[];
  year?: number;
}

const LoginDayGrid = ({ days, year }: LoginDayGridProps) => {
  const [activeIndex, setActiveIndex] = useState(days.length - 1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const firstWeekday = parseISO(days[0].date).getDay();
  const lastDate = days[days.length - 1].date;
  const futureDays =
    year && days[0].date === `${year}-01-01` && lastDate < `${year}-12-31`
      ? eachDayOfInterval({ start: addDays(parseISO(lastDate), 1), end: parseISO(`${year}-12-31`) }).map((day) => ({
          date: format(day, 'yyyy-MM-dd'),
        }))
      : [];
  const calendar = [...days, ...futureDays];
  const weekCount = Math.ceil((firstWeekday + calendar.length) / DAYS_PER_WEEK);
  const columns = `repeat(${weekCount}, ${CELL_SIZE})`;
  const rows = `repeat(${DAYS_PER_WEEK}, ${CELL_SIZE})`;

  // A phone shows only part of the year, so start at its newest days
  useLayoutEffect(() => {
    const container = scrollRef.current;
    const cell = gridRef.current?.children[days.length - 1];
    if (!container || !cell) return;
    container.scrollLeft += cell.getBoundingClientRect().right - container.getBoundingClientRect().right + 4;
  }, [days.length, year]);

  const handleKeyDown = (event: KeyboardEvent) => {
    const step = KEY_STEPS[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const index = Math.min(Math.max(activeIndex + step, 0), days.length - 1);
    setActiveIndex(index);
    (gridRef.current?.children[index] as HTMLElement | undefined)?.focus();
  };

  return (
    <>
      <Box ref={scrollRef} sx={{ overflowX: 'auto', p: 1, m: -1 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'auto max-content',
            justifyContent: 'start',
            columnGap: 2,
            rowGap: 1,
          }}
        >
          <Box aria-hidden sx={{ gridColumn: 2, display: 'grid', gridTemplateColumns: columns, columnGap: GAP }}>
            {getMonthLabels(calendar, firstWeekday).map(({ key, label, week }) => (
              <Typography key={key} variant='caption' sx={{ gridRow: 1, gridColumn: `${week + 1} / span 3` }} noWrap>
                {label}
              </Typography>
            ))}
          </Box>
          <Box aria-hidden sx={{ display: 'grid', gridTemplateRows: rows, rowGap: GAP }}>
            {WEEKDAY_LABELS.map((label, weekday) => (
              <Typography
                key={`weekday-${weekday + 1}`}
                variant='caption'
                sx={{ height: 0, alignSelf: 'center', display: 'flex', alignItems: 'center' }}
              >
                {label}
              </Typography>
            ))}
          </Box>
          <Box
            ref={gridRef}
            id='teacher-login-days'
            role='group'
            aria-label='การใช้งานรายวัน'
            onKeyDown={handleKeyDown}
            sx={{
              display: 'grid',
              gridAutoFlow: 'column',
              gridTemplateColumns: columns,
              gridTemplateRows: rows,
              gap: GAP,
            }}
          >
            {days.map((day, index) => (
              <Box
                key={day.date}
                id={`teacher-login-day-${day.date}`}
                component='button'
                type='button'
                aria-label={describeDay(day)}
                tabIndex={index === activeIndex ? 0 : -1}
                onMouseEnter={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                onClick={() => setActiveIndex(index)}
                style={index === 0 ? { gridRowStart: firstWeekday + 1 } : undefined}
                sx={[
                  {
                    p: 0,
                    minWidth: 0,
                    aspectRatio: '1',
                    border: 1,
                    borderRadius: 'calc(var(--shape-control, 6px) * 0.5)',
                    cursor: 'pointer',
                    '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 1 },
                  },
                  getCellColors(day),
                  index === activeIndex && { boxShadow: (theme) => `0 0 0 1px ${theme.palette.text.primary}` },
                ]}
              />
            ))}
            {futureDays.map(({ date }) => (
              <Box
                key={date}
                aria-hidden
                sx={{
                  border: '1px dashed',
                  borderColor: 'divider',
                  borderRadius: 'calc(var(--shape-control, 6px) * 0.5)',
                }}
              />
            ))}
          </Box>
        </Box>
      </Box>
      <Typography id='teacher-login-day-detail' variant='body2' sx={{ mt: 4, minHeight: '3em', color: 'text.primary' }}>
        {describeDay(days[activeIndex])}
      </Typography>
      <Box
        id='teacher-login-legend'
        sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 6, rowGap: 2 }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Typography variant='body2'>น้อย</Typography>
          {LEVELS.map((level) => (
            <Box key={level} component='span' role='img' aria-label={describeLevel(level)} title={describeLevel(level)}>
              <Swatch level={level} isFailedOnly={false} />
            </Box>
          ))}
          <Typography variant='body2'>มาก</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Swatch level={0} isFailedOnly />
          <Typography variant='body2'>เข้าไม่สำเร็จทั้งวัน</Typography>
        </Box>
        {futureDays.length > 0 && <Typography variant='body2'>กรอบเส้นประ คือวันที่ยังมาไม่ถึง</Typography>}
      </Box>
    </>
  );
};

export default LoginDayGrid;
