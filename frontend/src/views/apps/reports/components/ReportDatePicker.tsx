'use client';

import { useState } from 'react';

import ThaiDatePicker from '@/@core/components/mui/date-picker-thai';
import type { ThaiDatePickerProps } from '@/@core/components/mui/date-picker-thai/types';
import { getReportDateBounds } from '@/views/apps/admin/reports/report-date.utils';

/** Date field that offers the start of last year up to today. */
const ReportDatePicker = (props: ThaiDatePickerProps) => {
  const [bounds, setBounds] = useState(getReportDateBounds);

  return (
    <ThaiDatePicker
      {...props}
      density='compact'
      format='dd-MM-yyyy'
      placeholder='วัน/เดือน/ปี (พ.ศ.)'
      minDate={bounds.minDate}
      maxDate={bounds.maxDate}
      // A page left open overnight must still offer the new day.
      onOpen={() => setBounds(getReportDateBounds())}
    />
  );
};

export default ReportDatePicker;
