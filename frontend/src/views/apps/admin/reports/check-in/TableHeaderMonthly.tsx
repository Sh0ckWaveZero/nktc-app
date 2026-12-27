// ** MUI Imports
import { FormControl, InputLabel, MenuItem, OutlinedInput, Select, useTheme } from '@mui/material';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ThaiDatePicker from '@/@core/components/mui/date-picker-thai';
import { getReportDateBounds } from '@/views/apps/admin/reports/report-date.utils';
import { textShade } from '@/@core/theme/textShade';
import { FaFileExcel } from '@/@core/components/icon/lucide';

interface TableHeaderProps {
  selectedDate: Date | null;
  handleSelectedDate: (newDate: Date | null) => any;
  activityType?: string;
  handleActivityTypeChange?: (event: any) => void;
  activityTypes?: { value: string; label: string }[];
  onExport?: () => void | Promise<void>;
  isExportDisabled?: boolean;
}

const TableHeaderMonthly = (props: TableHeaderProps) => {
  // ** Props
  const {
    selectedDate,
    handleSelectedDate,
    activityType,
    handleActivityTypeChange,
    activityTypes,
    onExport,
    isExportDisabled,
  } = props;

  // ** Hooks
  const theme = useTheme();
  const { minDate, maxDate } = getReportDateBounds();

  return (
    <Box
      sx={{
        p: { xs: 4, sm: 5 },
        gap: 3,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      {onExport ? (
        <Button
          sx={{ width: { xs: '100%', sm: 'auto' } }}
          color='success'
          variant='outlined'
          id='admin-checkin-monthly-download-button'
          startIcon={<FaFileExcel fontSize='small' color={textShade(theme.palette, 'success')} />}
          onClick={() => void onExport()}
          disabled={isExportDisabled}
        >
          ดาวน์โหลด Excel
        </Button>
      ) : null}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 3, width: { xs: '100%', sm: 'auto' } }}>
        {activityTypes && handleActivityTypeChange && (
          <FormControl sx={{ width: { xs: '100%', sm: 300 } }}>
            <InputLabel id='admin-checkin-monthly-activity-type-label'>ประเภทกิจกรรม</InputLabel>
            <Select
              labelId='admin-checkin-monthly-activity-type-label'
              id='admin-checkin-monthly-activity-type-select'
              value={activityType || ''}
              onChange={handleActivityTypeChange}
              input={<OutlinedInput id='admin-checkin-monthly-activity-type-input' label='ประเภทกิจกรรม' />}
            >
              {activityTypes.map((type) => (
                <MenuItem key={type.value} value={type.value}>
                  {type.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
        <ThaiDatePicker
          density='compact'
          id='admin-checkin-monthly-date-picker'
          label='เลือกเดือน'
          value={selectedDate}
          onChange={handleSelectedDate}
          format='MMMM yyyy'
          views={['month', 'year']}
          minDate={minDate}
          maxDate={maxDate}
          placeholder='เดือน ปี (พ.ศ.)'
          sx={{ width: { xs: '100%', sm: 250 } }}
        />
      </Box>
    </Box>
  );
};

export default TableHeaderMonthly;
