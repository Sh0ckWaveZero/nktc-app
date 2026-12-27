// ** MUI Imports
import { Button, Box, FormControl, InputLabel, MenuItem, OutlinedInput, Select } from '@mui/material';
import ReportDatePicker from '../components/ReportDatePicker';
import { BsXCircle } from '@/@core/components/icon/lucide';

interface TableHeaderProps {
  value: any;
  defaultValue: string | undefined;
  handleChange: (event: any) => void;
  handleDateChange: (event: Date | null) => void;
  selectedDate: Date | null;
  handleClickOpen: () => void;
  isDisabled: boolean;
  activityType?: string;
  onActivityTypeChange?: (event: any) => void;
  activityTypes?: { value: string; label: string }[];
}

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  slotProps: {
    paper: {
      style: {
        maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
        width: 250,
      },
    },
  },
};

const TableHeaderDaily = (props: TableHeaderProps) => {
  // ** Props
  const {
    value,
    defaultValue,
    handleChange,
    selectedDate,
    handleDateChange,
    handleClickOpen,
    isDisabled,
    activityType,
    onActivityTypeChange,
    activityTypes,
  } = props;

  return (
    <Box
      sx={{
        p: { xs: 4, sm: 5 },
        gap: 3,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'flex-end',
      }}
    >
      {activityTypes && onActivityTypeChange && (
        <FormControl sx={{ width: { xs: '100%', sm: 300 } }}>
          <InputLabel id='select-activity-type-label'>ประเภทกิจกรรม</InputLabel>
          <Select
            labelId='select-activity-type-label'
            id='select-activity-type'
            value={activityType || ''}
            onChange={onActivityTypeChange}
            input={<OutlinedInput label='ประเภทกิจกรรม' />}
            MenuProps={MenuProps}
          >
            {activityTypes.map((type) => (
              <MenuItem key={type.value} value={type.value}>
                {type.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}
      <ReportDatePicker
        label='เลือกวันที่'
        value={selectedDate}
        onChange={handleDateChange}
        sx={{
          width: { xs: '100%', sm: 300 },
        }}
      />
      <FormControl sx={{ width: { xs: '100%', sm: 300 } }}>
        <InputLabel id='daily-check-in-classroom-label'>ห้องเรียน</InputLabel>
        <Select
          labelId='daily-check-in-classroom-label'
          id='daily-check-in-classroom'
          displayEmpty
          value={defaultValue ?? ''}
          onChange={handleChange}
          input={<OutlinedInput label='ห้องเรียน' />}
          renderValue={(selected: any) => selected}
          MenuProps={MenuProps}
        >
          <MenuItem disabled value=''>
            <em>ห้องเรียน</em>
          </MenuItem>

          {value.map((item: any) => (
            <MenuItem key={item.id} value={item.name}>
              {item.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <Button
        id='delete-daily-check-in-button'
        disabled={isDisabled}
        color='error'
        startIcon={<BsXCircle />}
        sx={{ minHeight: { xs: 44, sm: 40 }, width: { xs: '100%', sm: 'auto' } }}
        variant='outlined'
        onClick={handleClickOpen}
      >
        ลบการเช็คชื่อ
      </Button>
    </Box>
  );
};

export default TableHeaderDaily;
