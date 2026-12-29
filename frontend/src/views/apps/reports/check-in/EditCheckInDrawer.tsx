// ** React Imports
import { useState } from 'react';
import {
  Drawer,
  FormControl,
  Button,
  Stack,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  DialogActions,
  DialogContent,
} from '@mui/material';
import { AppTextField } from '@/@core/components/form';
import { formatThaiFullDate } from '../utils/format-thai-full-date';
import { ContentSaveOutline } from '@/@core/components/icon/lucide';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';

interface SidebarAddClassroomType {
  open: boolean;
  isSaving: boolean;
  toggle: () => void;
  onSubmitted: (event: any, value: any) => void;
  data: any;
  selectedDate: Date;
}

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
      slotProps={{ paper: { 'aria-labelledby': 'edit-check-in-title' } }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: 'min(100vw, 400px)', sm: 400 } } }}
    >
      <AppDialogTitle
        id='edit-check-in-title'
        title='แก้ไขเช็คชื่อกิจกรรมหน้าเสาธง'
        description={formatThaiFullDate(selectedDate)}
        onClose={handleClose}
        closeId='edit-check-in-close-button'
      />

      <form onSubmit={(event) => onSubmitted(event, { isCheckInStatus: values, data })}>
        <DialogContent>
          <Stack spacing={4}>
            <AppTextField
              id='รหัสนักเรียน'
              label='รหัสนักเรียน'
              value={data?.student?.studentId || ''}
              shrinkLabel
              slotProps={{
                input: { readOnly: true },
              }}
            />
            <AppTextField
              id='ชื่อ-นามสกุล'
              label='ชื่อ-นามสกุล'
              value={data?.account?.title + data?.account?.firstName + ' ' + data?.account?.lastName || ''}
              shrinkLabel
              slotProps={{
                input: { readOnly: true },
              }}
            />
            <AppTextField
              id='ชั้น'
              label='ชั้น'
              value={data?.classroomName?.name || ''}
              shrinkLabel
              slotProps={{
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
                <FormControlLabel
                  key={'internship'}
                  value='internship'
                  control={<Radio color='info' />}
                  label='ฝึกงาน'
                />
              </RadioGroup>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button id='edit-check-in-cancel-button' variant='outlined' color='inherit' onClick={handleClose}>
            ยกเลิก
          </Button>
          <Button
            id='edit-check-in-save-button'
            type='submit'
            variant='contained'
            startIcon={<ContentSaveOutline />}
            disabled={isSaving || data?.checkInStatus === values}
          >
            บันทึกข้อมูล
          </Button>
        </DialogActions>
      </form>
    </Drawer>
  );
};

export default SidebarEditCheckInDrawer;
