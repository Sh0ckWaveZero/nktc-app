// ** MUI Imports
import { Button, Box, FormControl, InputLabel, MenuItem, OutlinedInput, Select, Container } from '@mui/material';
import { useRef, type RefObject } from 'react';
import { useReactToPrint } from 'react-to-print';
import PrintSummaryReport from './PrintSummaryReport';
import { BsPrinter } from '@/@core/components/icon/lucide';

interface TableHeaderProps {
  classrooms: any;
  students: any;
  defaultValue: any[];
  handleChange: (event: any) => void;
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

const TableHeaderSummary = (props: TableHeaderProps) => {
  // ** Props
  const {
    students: value,
    defaultValue,
    handleChange,
    isDisabled,
    classrooms: classroom,
    activityType,
    onActivityTypeChange,
    activityTypes,
  } = props;
  const componentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: componentRef as RefObject<HTMLDivElement>,
  });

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
      {/* กิจกรรม (ถ้ามี) */}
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

      <FormControl sx={{ width: { xs: '100%', sm: 300 } }}>
        <InputLabel id='activity-summary-classroom-label'>ห้องเรียน</InputLabel>
        <Select
          labelId='activity-summary-classroom-label'
          id='activity-summary-classroom'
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

          {classroom.map((item: any) => (
            <MenuItem key={item.id} id={item.id} value={item.name}>
              {item.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <Button
        id='btn-print-activity-summary'
        disabled={isDisabled}
        color={'primary'}
        startIcon={<BsPrinter />}
        sx={{ minHeight: { xs: 44, sm: 40 }, width: { xs: '100%', sm: 'auto' } }}
        variant='contained'
        onClick={handlePrint}
      >
        พิมพ์รายงาน
      </Button>
      <Container sx={{ display: 'none' }}>
        <PrintSummaryReport ref={componentRef} value={value} classroom={defaultValue} activityType={activityType} />
      </Container>
    </Box>
  );
};

export default TableHeaderSummary;
