import { classroomOption } from '@/components/department-options';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { BsPrinter } from '@/@core/components/icon/lucide';
import FacetFilter from '@/@core/components/list-page/FacetFilter';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';
import PrintSummaryReport from './PrintSummaryReport';

interface TableHeaderSummaryProps {
  classrooms: { id: string; name: string }[];

  students: any;
  classroomName: string | undefined;
  onClassroomChange: (name: string) => void;
  isPrintDisabled: boolean;
}

const TableHeaderSummary = ({
  classrooms,
  students,
  classroomName,
  onClassroomChange,
  isPrintDisabled,
}: TableHeaderSummaryProps) => {
  const printRef = useRef<HTMLDivElement>(null);
  const handlePrint = useReactToPrint({ contentRef: printRef });

  return (
    <ListFilterBar
      id='check-in-summary-filters'
      tools={
        <Button
          id='btn-print-checkin-summary'
          disabled={isPrintDisabled}
          size='small'
          startIcon={<BsPrinter />}
          sx={{ minHeight: { xs: 44, sm: 36 } }}
          variant='contained'
          onClick={handlePrint}
        >
          พิมพ์รายงาน
        </Button>
      }
    >
      <FacetFilter
        id='check-in-summary-classroom'
        label='ห้องเรียน'
        required
        options={classrooms.map((room) => classroomOption(room, room.name))}
        value={classroomName ? [classroomName] : []}
        onChange={([name]) => onClassroomChange(name)}
      />
      <Box sx={{ display: 'none' }}>
        <PrintSummaryReport ref={printRef} value={students} classroom={classroomName} />
      </Box>
    </ListFilterBar>
  );
};

export default TableHeaderSummary;
