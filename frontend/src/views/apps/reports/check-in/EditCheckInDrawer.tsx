// ** React Imports
import { useState } from 'react';
import {
  Drawer,
  Typography,
  FormControl,
  TextField,
  Button,
  Box,
  Stack,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { BoxProps } from '@mui/material/Box';
import { formatThaiFullDate } from '../utils/format-thai-full-date';
import { Close } from '@/@core/components/icon/lucide';

interface SidebarAddClassroomType {
  open: boolean;
  isSaving: boolean;
  toggle: () => void;
  onSubmitted: (event: any, value: any) => void;
  data: any;
  selectedDate: Date;
}

const Header = styled(Box)<BoxProps>(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(3, 4),
  justifyContent: 'space-between',
  backgroundColor: theme.palette.background.default,
}));

const SidebarEditCheckInDrawer = (props: SidebarAddClassroomType) => {
  // ** Props
  const { open, isSaving, toggle, onSubmitted, data, selectedDate } = props;

  // ** State
  const [values, setValues] = useState(data?.checkInStatus);
  const handleClose = () => {
    setValues('');
    toggle();
  };

  return (
    <Drawer
      open={open}
      anchor='right'
      variant='temporary'
      onClose={handleClose}
      ModalProps={{ keepMounted: true }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: 'min(100vw, 400px)', sm: 400 } } }}
    >
      <Header>
        <Typography variant='h6'>แก้ไขเช็คชื่อกิจกรรมหน้าเสาธง</Typography>
        <Close fontSize='small' onClick={handleClose} sx={{ cursor: 'pointer' }} />
      </Header>

      <form onSubmit={(event) => onSubmitted(event, { isCheckInStatus: values, data })}>
        <Stack sx={{ p: { xs: 3, sm: 4 } }} spacing={{ xs: 3, sm: 4 }}>
          <Typography variant='subtitle1' component='h2'>
            {formatThaiFullDate(selectedDate)}
          </Typography>
          <TextField
            fullWidth
            id='รหัสนักเรียน'
            label='รหัสนักเรียน'
            value={data?.student?.studentId || ''}
            slotProps={{
              inputLabel: { shrink: true },
              input: { readOnly: true },
            }}
          />
          <TextField
            fullWidth
            id='ชื่อ-นามสกุล'
            label='ชื่อ-นามสกุล'
            value={data?.account?.title + data?.account?.firstName + ' ' + data?.account?.lastName || ''}
            slotProps={{
              inputLabel: { shrink: true },
              input: { readOnly: true },
            }}
          />
          <TextField
            fullWidth
            id='ชั้น'
            label='ชั้น'
            value={data?.classroomName?.name || ''}
            slotProps={{
              inputLabel: { shrink: true },
              input: { readOnly: true },
            }}
          />
          <FormControl>
            <FormLabel id='demo-radio-buttons-group-label'>การเช็คชื่อ</FormLabel>
            <RadioGroup
              aria-labelledby='demo-radio-buttons-group-label'
              defaultValue={data?.checkInStatus}
              value={values}
              onChange={(event) => setValues(event.target.value)}
              name='radio-buttons-group'
            >
              <FormControlLabel key={'present'} value='present' control={<Radio color='success' />} label='มาเรียน' />
              <FormControlLabel key={'absent'} value='absent' control={<Radio color='error' />} label='ขาด' />
              <FormControlLabel key={'late'} value='late' control={<Radio color='warning' />} label='มาสาย' />
              <FormControlLabel key={'leave'} value='leave' control={<Radio color='secondary' />} label='ลา' />
              <FormControlLabel key={'internship'} value='internship' control={<Radio color='info' />} label='ฝึกงาน' />
            </RadioGroup>
          </FormControl>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Button
              id='edit-check-in-save-button'
              disabled={isSaving || data?.checkInStatus === values}
              size='large'
              type='submit'
              variant='contained'
              sx={{ mr: 3 }}
            >
              บันทึกข้อมูล
            </Button>
          </Box>
        </Stack>
      </form>
    </Drawer>
  );
};

export default SidebarEditCheckInDrawer;
