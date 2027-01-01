import * as React from 'react';
import { styled } from '@mui/material/styles';
import { PickerDay as PickersDay, PickerDayProps as PickersDayProps } from '@mui/x-date-pickers/PickerDay';
import { isSameDay, startOfWeek, addDays, isWithinInterval, format } from 'date-fns';
import { th } from 'date-fns/locale';
import type { DatePickerFieldProps } from '@mui/x-date-pickers/DatePicker';
import { usePickerContext, useSplitFieldProps } from '@mui/x-date-pickers/hooks';
import { useForkRef } from '@mui/material/utils';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import { AppTextField } from '@/@core/components/form';
import { BUDDHIST_ERA_OFFSET } from '@/@core/utils/constants';
import ThaiDatePicker from '@/@core/components/mui/date-picker-thai';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { FcCalendar } from '@/@core/components/icon/lucide';

const formatThaiShort = (date: Date): string => {
  const day = format(date, 'd', { locale: th });
  const month = format(date, 'MM');
  const year = date.getFullYear() + BUDDHIST_ERA_OFFSET;
  return `${day.padStart(2, '0')}/${month}/${year}`;
};
// date-fns helper functions
const getStartOfWeek = (date: Date): Date => {
  return startOfWeek(date, { weekStartsOn: 1 }); // Monday as first day
};

const getEndOfWeek = (date: Date): Date => {
  const start = getStartOfWeek(date);
  return addDays(start, 4); // Friday (Monday + 4 days)
};

interface CustomPickerDayProps extends PickersDayProps {
  dayIsBetween?: boolean;
  isFirstDay?: boolean;
  isLastDay?: boolean;
}

interface WeekRangePickerFieldProps extends DatePickerFieldProps {
  displayValue: string;
}

const WeekRangePickerField = React.forwardRef<HTMLDivElement, WeekRangePickerFieldProps>(function WeekRangePickerField(
  { displayValue, ...props },
  forwardedRef,
) {
  const picker = usePickerContext();
  const { forwardedProps } = useSplitFieldProps(props, 'date');
  const pickerRef = useForkRef(picker.rootRef, forwardedRef);
  const fieldProps = forwardedProps as React.ComponentProps<typeof AppTextField>;
  const openPicker = () => {
    if (picker.triggerStatus === 'enabled') picker.setOpen(true);
  };

  return (
    <AppTextField
      {...fieldProps}
      ref={pickerRef}
      inputRef={picker.triggerRef}
      label={picker.label as string}
      placeholder='วัน เดือน ปี (พ.ศ.)'
      value={displayValue}
      disabled={picker.disabled || picker.triggerStatus === 'hidden'}
      onClick={openPicker}
      onKeyDown={(event) => {
        fieldProps.onKeyDown?.(event);
        if (event.defaultPrevented || (event.key !== 'Enter' && event.key !== ' ')) return;
        event.preventDefault();
        openPicker();
      }}
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position='end'>
              <IconButton
                aria-label='เปิดปฏิทินเลือกสัปดาห์'
                aria-haspopup='dialog'
                aria-expanded={picker.open}
                edge='end'
                disabled={picker.triggerStatus !== 'enabled'}
                onClick={(event) => {
                  event.stopPropagation();
                  openPicker();
                }}
              >
                <FcCalendar fontSize='small' />
              </IconButton>
            </InputAdornment>
          ),
        },
        htmlInput: {
          readOnly: true,
          'aria-label': `${String(picker.label)}: ${displayValue}`,
          'aria-haspopup': 'dialog',
        },
      }}
    />
  );
});
const CustomPickersDay = styled(PickersDay, {
  shouldForwardProp: (prop) => prop !== 'dayIsBetween' && prop !== 'isFirstDay' && prop !== 'isLastDay',
})<CustomPickerDayProps>(({ theme, dayIsBetween, isFirstDay, isLastDay }) => ({
  ...(dayIsBetween && {
    borderRadius: SHAPE_TOKENS.control,
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.common.white,
    '&:hover, &:focus': {
      backgroundColor: theme.palette.primary.dark,
    },
  }),
  ...(isFirstDay && {
    borderTopLeftRadius: SHAPE_TOKENS.control,
    borderBottomLeftRadius: SHAPE_TOKENS.control,
  }),
  ...(isLastDay && {
    borderTopRightRadius: SHAPE_TOKENS.control,
    borderBottomRightRadius: SHAPE_TOKENS.control,
  }),
}));

interface TableHeaderProps {
  selectedDate: Date | null;
  handleSelectedDate: (newDate: Date | null) => any;
}

export default function CustomDay(props: TableHeaderProps) {
  const { selectedDate, handleSelectedDate } = props;

  const renderWeekPickerDay = React.useCallback(
    (pickersDayProps: PickersDayProps) => {
      const { day } = pickersDayProps;

      if (!selectedDate || !day) {
        return <PickersDay {...(pickersDayProps as any)} />;
      }

      // AdapterDateFns should provide Date objects
      // Convert to Date if needed for compatibility
      const dayAsDate = (day as any) instanceof Date ? (day as any as Date) : new Date((day as any).valueOf());

      const start = getStartOfWeek(selectedDate);
      const end = getEndOfWeek(selectedDate);
      const dayIsBetween = isWithinInterval(dayAsDate, { start, end });
      const isFirstDay = isSameDay(dayAsDate, start);
      const isLastDay = isSameDay(dayAsDate, end);

      return (
        <CustomPickersDay
          {...(pickersDayProps as any)}
          dayIsBetween={dayIsBetween}
          isFirstDay={isFirstDay}
          isLastDay={isLastDay}
        />
      );
    },
    [selectedDate],
  );

  const weekRangeLabel = React.useMemo(() => {
    if (!selectedDate) return '';
    const start = getStartOfWeek(selectedDate);
    const end = getEndOfWeek(selectedDate);
    return `${formatThaiShort(start)} - ${formatThaiShort(end)}`;
  }, [selectedDate]);

  return (
    <ThaiDatePicker
      label='เลือกสัปดาห์'
      value={selectedDate}
      onChange={(newValue) => handleSelectedDate(newValue as Date | null)}
      density='compact'
      sx={{ width: '100%' }}
      slots={{
        day: renderWeekPickerDay as any,
        field: WeekRangePickerField as any,
      }}
      slotProps={{
        field: {
          fullWidth: true,
          size: 'small',
          displayValue: weekRangeLabel,
        },
      }}
      format='dd/MM/yyyy'
    />
  );
}
