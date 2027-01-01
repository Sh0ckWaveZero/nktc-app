import Box from '@mui/material/Box';
import { visuallyHidden } from '@mui/utils';

const ListStatus = ({ message }: { message: string }) => (
  <Box component='span' role='status' sx={visuallyHidden}>
    {message}
  </Box>
);

export default ListStatus;
