import { isValid, parseISO } from 'date-fns';
import { useState } from 'react';

import ThaiDatePicker from '@/@core/components/mui/date-picker-thai';
import { formatDateForAPI } from '@/@core/components/mui/date-picker-thai/utils';
import { isValidCalendarDate } from '@/utils/academic-calendar';

interface DateFieldProps {
  id: string;
  label: string;
  /** วันที่รูปแบบ YYYY-MM-DD หรือข้อความว่างเมื่อยังไม่เลือก */
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  disabled?: boolean;
}

// ปีที่ยังพิมพ์ไม่ครบ เช่น พ.ศ. 256 ยังไม่ใช่วันที่
const EARLIEST_YEAR = 1900;
const toDateKey = (date: Date | null) =>
  date && isValid(date) && date.getFullYear() >= EARLIEST_YEAR ? formatDateForAPI(date) : '';
const toDate = (value: string) => (isValidCalendarDate(value) ? parseISO(value) : null);

/** ช่องเลือกวันที่ พ.ศ. ที่เก็บค่าเป็น YYYY-MM-DD ให้ตรงกับข้อมูลปฏิทิน */
const DateField = ({ id, label, value, onChange, error, hint, disabled }: DateFieldProps) => {
  // เก็บสิ่งที่กำลังพิมพ์ไว้ในช่อง ไม่อย่างนั้นตัวเลขจะหายก่อนพิมพ์ปีครบ
  const [draft, setDraft] = useState<Date | null>(() => toDate(value));
  const handleChange = (date: Date | null) => {
    setDraft(date);
    onChange(toDateKey(date));
  };

  return (
    <ThaiDatePicker
      id={id}
      label={label}
      value={toDateKey(draft) === value ? draft : toDate(value)}
      onChange={handleChange}
      format='dd/MM/yyyy'
      placeholder='วัน เดือน ปี (พ.ศ.)'
      error={Boolean(error)}
      helperText={error || hint}
      disabled={disabled}
    />
  );
};

export default DateField;
