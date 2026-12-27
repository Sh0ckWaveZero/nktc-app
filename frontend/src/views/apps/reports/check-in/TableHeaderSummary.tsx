// ** MUI Imports
import { Button, Box, FormControl, InputLabel, MenuItem, OutlinedInput, Select, Container } from '@mui/material';
import { useRef, type RefObject } from 'react';
import { BsPrinter } from 'react-icons/bs';
import { useReactToPrint } from 'react-to-print';
import PrintSummaryReport from './PrintSummaryReport';

interface TableHeaderProps {
  classrooms: any;
  students: any;
  defaultValue: any[];
  handleChange: (event: any) => void;
  isDisabled: boolean;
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
  const { students: value, defaultValue, handleChange, isDisabled, classrooms: classroom } = props;
  const componentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: componentRef as RefObject<HTMLDivElement>,
  });

  return (
    <Box sx={{ p: 5, pb: 3, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end' }}>
      <FormControl sx={{ mr: 4, mb: 2, width: 300 }}>
        <InputLabel id='check-in-summary-classroom-label'>ห้องเรียน</InputLabel>
        <Select
          labelId='check-in-summary-classroom-label'
          id='check-in-summary-classroom'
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
        id='btn-print-checkin-summary'
        disabled={isDisabled}
        color={'primary'}
        startIcon={<BsPrinter />}
        sx={{ mr: 4, mb: 2, height: 56 }}
        variant='contained'
        onClick={handlePrint}
      >
        พิมพ์รายงาน
      </Button>
      <Container sx={{ display: 'none' }}>
        <PrintSummaryReport ref={componentRef} value={value} classroom={defaultValue} />
      </Container>
    </Box>
  );
};

export default TableHeaderSummary;
