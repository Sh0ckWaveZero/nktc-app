import { Box, FormControl } from '@mui/material';

import CustomDay from '../../admin/reports/check-in/CustomPickersDay';

interface TableHeaderProps {
  selectedDate: Date | null;
  handleSelectedDate: (newDate: Date | null) => any;
}

const StudentTableHeader = ({ selectedDate, handleSelectedDate }: TableHeaderProps) => (
  <Box sx={{ p: { xs: 2.5, sm: 3 }, pb: 2, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end' }}>
    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}>
      <FormControl sx={{ width: { xs: '100%', sm: 340 } }} size='medium'>
        <CustomDay selectedDate={selectedDate} handleSelectedDate={handleSelectedDate} />
      </FormControl>
    </Box>
  </Box>
);

export default StudentTableHeader;
