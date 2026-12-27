import { Box, Button, FormControl, InputLabel, MenuItem, OutlinedInput, Select } from '@mui/material';
import { useTheme } from '@mui/material';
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

const TableHeader = ({
  selectedDate,
  handleSelectedDate,
  activityType,
  handleActivityTypeChange,
  activityTypes,
  onExport,
  isExportDisabled,
}: TableHeaderProps) => {
  const theme = useTheme();
  const { minDate, maxDate } = getReportDateBounds();

  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
        p: { xs: 4, sm: 5 },
        borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
      }}
    >
      {onExport ? (
        <Button
          variant='outlined'
          color='success'
          sx={{ width: { xs: '100%', sm: 'auto' } }}
          id='admin-checkin-download-button'
          startIcon={<FaFileExcel fontSize='small' color={textShade(theme.palette, 'success')} />}
          onClick={() => void onExport()}
          disabled={isExportDisabled}
        >
          ดาวน์โหลด Excel
        </Button>
      ) : null}

      {activityTypes && handleActivityTypeChange && (
        <FormControl sx={{ width: { xs: '100%', sm: 250 } }}>
          <InputLabel id='admin-checkin-activity-type-label'>ประเภทกิจกรรม</InputLabel>
          <Select
            labelId='admin-checkin-activity-type-label'
            id='admin-checkin-activity-type-select'
            value={activityType || ''}
            onChange={handleActivityTypeChange}
            input={<OutlinedInput id='admin-checkin-activity-type-input' label='ประเภทกิจกรรม' />}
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
        id='admin-checkin-date-picker'
        label='เลือกวันที่'
        value={selectedDate}
        onChange={handleSelectedDate}
        format='dd/MM/yyyy'
        minDate={minDate}
        maxDate={maxDate}
        placeholder='วัน เดือน ปี (พ.ศ.)'
        sx={{ width: { xs: '100%', sm: 250 } }}
      />
    </Box>
  );
};

export default TableHeader;
