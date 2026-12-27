// ** MUI Imports
import { FormControl, InputLabel, MenuItem, OutlinedInput, Select, useTheme } from '@mui/material';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CustomDay from './CustomPickersDay';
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

const TableHeader = (props: TableHeaderProps) => {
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
          id='admin-checkin-weekly-download-button'
          startIcon={<FaFileExcel fontSize='small' color={textShade(theme.palette, 'success')} />}
          onClick={() => void onExport()}
          disabled={isExportDisabled}
        >
          ดาวน์โหลด Excel
        </Button>
      ) : null}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 3, width: { xs: '100%', sm: 'auto' } }}>
        {activityTypes && handleActivityTypeChange && (
          <FormControl sx={{ width: { xs: '100%', sm: 300 } }} size='medium'>
            <InputLabel id='admin-checkin-weekly-activity-type-label'>ประเภทกิจกรรม</InputLabel>
            <Select
              labelId='admin-checkin-weekly-activity-type-label'
              id='admin-checkin-weekly-activity-type-select'
              value={activityType || ''}
              onChange={handleActivityTypeChange}
              input={<OutlinedInput id='admin-checkin-weekly-activity-type-input' label='ประเภทกิจกรรม' />}
            >
              {activityTypes.map((type) => (
                <MenuItem key={type.value} value={type.value}>
                  {type.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
        <FormControl sx={{ width: { xs: '100%', sm: 340 } }} size='medium'>
          <CustomDay selectedDate={selectedDate} handleSelectedDate={handleSelectedDate} />
        </FormControl>
      </Box>
    </Box>
  );
};

export default TableHeader;
