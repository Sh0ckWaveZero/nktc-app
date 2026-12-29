import {
  Box,
  Button,
  ButtonProps,
  Dialog,
  DialogActions,
  DialogContent,
  Grid,
  MenuItem,
  Skeleton,
  Typography,
  styled,
} from '@mui/material';
import Fade, { FadeProps } from '@mui/material/Fade';
import { MouseEvent, ReactElement, Ref, forwardRef, useCallback, useEffect, useState } from 'react';

import CustomAvatar from '@/@core/components/mui/avatar';
import Icon from '@/@core/components/icon';
import { AppTextField } from '@/@core/components/form';
import { generateErrorMessages } from '@/utils/event';
import { getInitials } from '@/@core/utils/get-initials';
import { goodnessIndividualStore } from '@/store/apps/goodness-individual';
import { shallow } from 'zustand/shallow';
import { toast } from 'react-toastify';
import useImageQuery from '@/hooks/useImageQuery';
import useImageCompression from '@/hooks/useImageCompression';
import RecordDatePicker from '@/views/apps/record-goodness/components/RecordDatePicker';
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
  marginRight: theme.spacing(2),
  [theme.breakpoints.down('sm')]: { marginRight: 0 },
  borderRadius: theme.shape.borderRadius,
}));

const ResetButtonStyled = styled(Button)<ButtonProps>(({ theme }) => ({
  marginLeft: theme.spacing(2),
  [theme.breakpoints.down('sm')]: {
    width: '100%',
    marginLeft: 0,
    textAlign: 'center',
    marginTop: theme.spacing(2),
  },
}));

interface DialogAddCardProps {
  show: boolean;
  data: any;
  handleClose: () => void;
  handleOnSearch: () => void;
  user: any;
}
const DialogAddCard = (props: DialogAddCardProps) => {
  const { show, data, handleClose, handleOnSearch, user } = props;

  // hooks
  const { createGoodnessIndividual }: any = goodnessIndividualStore(
    (state: any) => ({ createGoodnessIndividual: state.createGoodnessIndividual }),
    shallow,
  );

  // ** States
  const [goodTypeScore, setGoodTypeScore] = useState<string>(''); // คะแนนที่ได้
  const [imgSrc, setImgSrc] = useState<string>('');
  const [inputValue, setInputValue] = useState<string>('');
  const [loadingImg, setLoadingImg] = useState<boolean>(false);
  const [details, setDetails] = useState<string>('');
  const [onSubmit, setOnSubmit] = useState<boolean>(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());

  const account = data?.user?.account;
  const avatar = account?.avatar;
  const fullName = (account?.title ?? '') + (account?.firstName ?? '') + ' ' + (account?.lastName ?? '');
  const classroom = data?.classroom?.name;

  const { imageCompressed, handleInputImageChange } = useImageCompression();

  useEffect(() => {
    if (imageCompressed) {
      setLoadingImg(true);
      setImgSrc(imageCompressed);
      setLoadingImg(false);
    }
  }, [imageCompressed]);

  const { isLoading, image } = useImageQuery(avatar);

  const handleInputChange = ({ target }: any) => {
    if (target.name === 'details') {
      setDetails(target.value);
    } else if (target.name === 'goodTypeScore') {
      setGoodTypeScore(target.value);
    }
  };

  const handleInputImageReset = () => {
    setInputValue('');
    setImgSrc('');
  };

  const handleSubmit = async (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setOnSubmit(true);
    if (goodTypeScore === '') {
      return;
    }
    handleClose();
    const { ...rest } = data;
    const body = {
      studentId: rest?.user?.username,
      studentKey: rest?.id,
      classroomId: rest?.classroomId,
      image: imgSrc,
      goodnessScore: Number(goodTypeScore),
      goodnessDetail: details,
      goodDate: selectedDate ? selectedDate.toISOString() : undefined,
    };

    const toastId = toast.info('กำลังบันทึกข้อมูล...', {
      autoClose: false,
      hideProgressBar: true,
    });
    await createGoodnessIndividual(body).then((res: any) => {
      if (res?.name !== 'AxiosError') {
        toast.dismiss(toastId);
        toast.success('บันทึกข้อมูลสำเร็จ');
        handleOnSearch();
      } else {
        const { data } = res?.response || {};
        const message = generateErrorMessages[data?.message] || data?.message;
        toast.dismiss(toastId);
        toast.error(message || 'เกิดข้อผิดพลาด');
      }
    });
  };

  const handleSelectedDate = useCallback(
    (newDate: Date | null) => {
      setSelectedDate(newDate);
    },
    [setSelectedDate],
  );

  return (
    <Dialog fullWidth open={show} maxWidth='sm' onClose={handleClose} slots={{ transition: Transition }}>
      <AppDialogTitle title='บันทึกความดี' onClose={handleClose} closeId='record-goodness-close-button' />
      <DialogContent>
        <Grid container spacing={4}>
          <Grid
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
            size={12}
          >
            {isLoading ? (
              <Skeleton variant='circular' width={80} height={80} />
            ) : image ? (
              <CustomAvatar src={image as string} sx={{ width: 80, height: 80 }} />
            ) : (
              <CustomAvatar skin='light' color={'primary'} sx={{ width: 80, height: 80, fontSize: '2rem' }}>
                {getInitials((account?.firstName ?? '') + ' ' + (account?.lastName ?? ''))}
              </CustomAvatar>
            )}
          </Grid>
          <Grid size={12}>
            <Grid container spacing={4}>
              <Grid
                size={{
                  xs: 12,
                  sm: 6,
                }}
              >
                <AppTextField
                  name='fullName'
                  value={fullName}
                  autoComplete='off'
                  label='ชื่อ-นามสกุล'
                  onChange={handleInputChange}
                  placeholder='ชื่อ-นามสกุล'
                  shrinkLabel
                  slotProps={{
                    input: { readOnly: true },
                  }}
                />
              </Grid>
              <Grid
                size={{
                  xs: 12,
                  sm: 6,
                }}
              >
                <AppTextField
                  name='classroom'
                  value={classroom}
                  autoComplete='off'
                  label='ระดับชั้น'
                  placeholder='ระดับชั้น'
                  shrinkLabel
                  slotProps={{
                    input: { readOnly: true },
                  }}
                  onChange={handleInputChange}
                />
              </Grid>
              <Grid
                size={{
                  xs: 12,
                  sm: 6,
                }}
              >
                <RecordDatePicker value={selectedDate} onChange={handleSelectedDate} />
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
                  value={goodTypeScore}
                  label='คะแนนความดี'
                  onChange={handleInputChange}
                  error={Boolean(onSubmit && !goodTypeScore)}
                  helperText={onSubmit && !goodTypeScore ? 'กรุณากรอกคะแนนความดี' : undefined}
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
                  minRows={1}
                  maxRows={5}
                  name='details'
                  label='รายละเอียดของการทำความดี'
                  value={details}
                  autoComplete='off'
                  onChange={handleInputChange}
                  placeholder='รายละเอียดของการทำความดี'
                />
              </Grid>

              <Grid sx={{ mt: 4.8, mb: 3 }} size={12}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {imgSrc && <ImgStyled src={imgSrc} alt='รูปที่แนบ' />}
                  <Box>
                    <Button
                      loading={loadingImg}
                      startIcon={<Icon icon={'uil:image-upload'} />}
                      id='record-goodness-upload-image-button'
                      variant='outlined'
                      component='label'
                      htmlFor='account-settings-upload-image'
                    >
                      แนบไฟล์รูปภาพ
                      <input
                        hidden
                        type='file'
                        value={inputValue}
                        onChange={handleInputImageChange}
                        accept='image/png, image/jpeg, image/webp'
                        id='account-settings-upload-image'
                      />
                    </Button>
                    {imgSrc && (
                      <ResetButtonStyled
                        id='record-goodness-remove-image-button'
                        color='error'
                        variant='text'
                        onClick={handleInputImageReset}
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
        <Button variant='outlined' color='inherit' id='record-goodness-cancel-button' onClick={handleClose}>
          ยกเลิก
        </Button>
        <Button
          startIcon={<ContentSaveOutline />}
          id='record-goodness-save-button'
          variant='contained'
          onClick={handleSubmit}
        >
          บันทึกความดี
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DialogAddCard;
