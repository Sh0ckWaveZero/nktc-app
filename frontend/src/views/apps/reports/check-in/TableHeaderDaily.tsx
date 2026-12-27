// ** MUI Imports
import { Button, Box, FormControl, InputLabel, MenuItem, OutlinedInput, Select } from '@mui/material';
import { BsXCircle } from 'react-icons/bs';
import ThaiDatePicker from '@/@core/components/mui/date-picker-thai';

interface TableHeaderProps {
  value: any;
  defaultValue: any[];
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
    <Box sx={{ p: 5, pb: 3, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end' }}>
      {activityTypes && onActivityTypeChange && (
        <FormControl sx={{ mr: 4, mb: 2, width: 300 }}>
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
      <ThaiDatePicker
        label='เลือกวันที่'
        value={selectedDate}
        onChange={handleDateChange}
        format='dd-MM-yyyy'
        minDate={new Date(new Date().getFullYear() - 1, 0, 1)}
        maxDate={new Date()}
        placeholder='วัน/เดือน/ปี (พ.ศ.)'
        sx={{
          mr: 4,
          mb: 2,
          width: 300,
        }}
      />
      <FormControl sx={{ mr: 4, mb: 2, width: 300 }}>
        <InputLabel id='daily-check-in-classroom-label'>ห้องเรียน</InputLabel>
        <Select
          labelId='daily-check-in-classroom-label'
          id='daily-check-in-classroom'
          displayEmpty
          value={defaultValue ?? []}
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
        sx={{ mr: 4, mb: 2, height: 56 }}
        variant='outlined'
        onClick={handleClickOpen}
      >
        ลบการเช็คชื่อ
      </Button>
    </Box>
  );
};

export default TableHeaderDaily;
