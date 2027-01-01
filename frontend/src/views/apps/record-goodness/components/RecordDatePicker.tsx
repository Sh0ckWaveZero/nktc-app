import { useState } from 'react';
import ThaiDatePicker from '@/@core/components/mui/date-picker-thai';

interface RecordDatePickerProps {
  value: Date | null;
  onChange: (date: Date | null) => void;
}

const createSelectableRange = () => {
  const today = new Date();
  return { minDate: new Date(today.getFullYear() - 1, 0, 1), maxDate: today };
};

const RecordDatePicker = ({ value, onChange }: RecordDatePickerProps) => {
  const [{ minDate, maxDate }] = useState(createSelectableRange);

  return (
    <ThaiDatePicker
      label='เลือกวันที่'
      value={value}
      onChange={onChange}
      format='dd MMMM yyyy'
      minDate={minDate}
      maxDate={maxDate}
      placeholder='วัน เดือน ปี (พ.ศ.)'
    />
  );
};

export default RecordDatePicker;
