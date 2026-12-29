import {
  Box,
  Button,
  ButtonProps,
  Dialog,
  DialogActions,
  DialogContent,
  Grid,
  MenuItem,
  Typography,
  styled,
} from '@mui/material';
import { ReactElement, Ref, forwardRef } from 'react';
import Fade, { FadeProps } from '@mui/material/Fade';

import Icon from '@/@core/components/icon';
import { AppTextField } from '@/@core/components/form';
import RecordDatePicker from '@/views/apps/record-goodness/components/RecordDatePicker';
import { useGoodnessGroupForm } from '@/hooks/features/goodness';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ContentSaveOutline } from '@/@core/components/icon/lucide';

const Transition = forwardRef(function Transition(
  props: FadeProps & { children?: ReactElement<any, any> },
  ref: Ref<unknown>,
) {
  return <Fade ref={ref} {...props} />;
});

const ImgStyled = styled('img')(({ theme }) => ({
  width: 120,
  height: 120,
  marginRight: theme.spacing(6.25),
  borderRadius: theme.shape.borderRadius,
}));

const ResetButtonStyled = styled(Button)<ButtonProps>(({ theme }) => ({
  marginLeft: theme.spacing(4.5),
  [theme.breakpoints.down('sm')]: {
    width: '100%',
    marginLeft: 0,
    textAlign: 'center',
    marginTop: theme.spacing(4),
  },
}));

interface DialogAddGoodnessGroupProps {
  onOpen: boolean;
  data: any;
  handleClose: () => void;
  handleSusses: () => void;
  auth: any;
}
const DialogAddGroup = (props: DialogAddGoodnessGroupProps) => {
  const { onOpen, data, handleClose, auth, handleSusses } = props;

  // Use custom hook for form management
  const form = useGoodnessGroupForm({
    students: data,
    onSuccess: handleSusses,
    onClose: handleClose,
  });

  return (
    <Dialog fullWidth open={onOpen} maxWidth='sm' onClose={form.handleClose} slots={{ transition: Transition }}>
      <AppDialogTitle
        title='บันทึกการทำความดีแบบกลุ่ม'
        onClose={form.handleClose}
        closeId='record-goodness-group-close-button'
      />
      <DialogContent>
        <Grid container spacing={4}>
          <Grid size={12}>
            <Grid container spacing={4}>
              <Grid
                size={{
                  xs: 12,
                  sm: 6,
                }}
              >
                <RecordDatePicker value={form.selectedDate} onChange={form.handleSelectedDate} />
              </Grid>
              <Grid
                size={{
                  xs: 12,
                  sm: 6,
                }}
              >
                <AppTextField
                  select
                  required
                  name='goodTypeScore'
                  id='goodTypeScore'
                  value={form.goodTypeScore}
                  label='คะแนนความดี'
                  onChange={form.handleInputChange}
                  error={Boolean(form.onSubmit && !form.goodTypeScore)}
                  helperText={form.onSubmit && !form.goodTypeScore ? 'กรุณากรอกคะแนนความดี' : undefined}
                >
                  <MenuItem value=''>
                    <em>คะแนนความดี</em>
                  </MenuItem>
                  <MenuItem value={5}>5</MenuItem>
                </AppTextField>
              </Grid>
              <Grid size={12}>
                <AppTextField
                  multiline
                  minRows={2}
                  maxRows={5}
                  name='details'
                  label='รายละเอียดของการทำความดี'
                  value={form.details}
                  autoComplete='off'
                  onChange={form.handleInputChange}
                  placeholder='รายละเอียดของการทำความดี'
                />
              </Grid>

              <Grid sx={{ mt: 4.8, mb: 3 }} size={12}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {form.imgSrc && <ImgStyled src={form.imgSrc} alt='รูปที่แนบ' />}
                  <Box>
                    <Button
                      loading={form.loadingImg}
                      startIcon={<Icon icon={'uil:image-upload'} />}
                      id='record-goodness-group-upload-image-button'
                      variant='outlined'
                      component='label'
                      htmlFor='account-settings-upload-image'
                    >
                      แนบไฟล์รูปภาพ
                      <input
                        hidden
                        type='file'
                        value={form.inputValue}
                        onChange={form.handleInputImageChange}
                        accept='image/png, image/jpeg, image/webp'
                        id='account-settings-upload-image'
                      />
                    </Button>
                    {form.imgSrc && (
                      <ResetButtonStyled
                        id='record-goodness-group-remove-image-button'
                        color='error'
                        variant='text'
                        onClick={form.handleInputImageReset}
                      >
                        ลบรูป
                      </ResetButtonStyled>
                    )}
                    <Typography variant='body2' sx={{ mt: 5 }}>
                      อนุญาต PNG, JPEG หรือ WEBP
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button variant='outlined' color='inherit' id='record-goodness-group-cancel-button' onClick={form.handleClose}>
          ยกเลิก
        </Button>
        <Button
          startIcon={<ContentSaveOutline />}
          id='record-goodness-group-save-button'
          variant='contained'
          onClick={form.handleSubmit}
          disabled={form.isSubmitting}
        >
          บันทึกความดี
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DialogAddGroup;
