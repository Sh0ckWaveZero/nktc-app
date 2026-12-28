import {
  Box,
  Button,
  ButtonProps,
  Dialog,
  DialogActions,
  DialogContent,
  Grid,
  IconButton,
  Typography,
  styled,
} from '@mui/material';
import { MouseEvent, ReactElement, Ref, forwardRef, useEffect, useState, useCallback } from 'react';
import Fade, { FadeProps } from '@mui/material/Fade';

import Icon from '@/@core/components/icon';
import { AppTextField } from '@/@core/components/form';
import { generateErrorMessages } from '@/utils/event';
import { shallow } from 'zustand/shallow';
import { toast } from 'react-toastify';
import useImageCompression from '@/hooks/useImageCompression';
import { badnessIndividualStore } from '@/store/index';
import BadnessScoreField from '@/views/apps/record-badness/components/BadnessScoreField';
import RecordDatePicker from '@/views/apps/record-goodness/components/RecordDatePicker';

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

  // hooks
  const { createBadnessGroup }: any = badnessIndividualStore(
    (state: any) => ({ createBadnessGroup: state.createBadnessGroup }),
    shallow,
  );

  // ** States
  const [badTypeScore, setBadTypeScore] = useState<string>(''); // คะแนนที่ได้
  const [imgSrc, setImgSrc] = useState<string>('');
  const [inputValue, setInputValue] = useState<string>('');
  const [loadingImg, setLoadingImg] = useState<boolean>(false);
  const [details, setDetails] = useState<string>('');
  const [onSubmit, setOnSubmit] = useState<boolean>(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());

  const { imageCompressed, handleInputImageChange } = useImageCompression();

  useEffect(() => {
    if (imageCompressed) {
      setLoadingImg(true);
      setImgSrc(imageCompressed);
      setLoadingImg(false);
    }
  }, [imageCompressed]);

  const handleInputChange = ({ target }: any) => {
    if (target.name === 'details') {
      setDetails(target.value);
    } else if (target.name === 'badTypeScore') {
      setBadTypeScore(target.value);
    }
  };

  const handleInputImageReset = useCallback(() => {
    setInputValue('');
    setImgSrc('');
  }, [setInputValue, setImgSrc]);

  const onHandleClose = () => {
    setImgSrc('');
    setBadTypeScore('');
    setDetails('');
    setOnSubmit(false);
    handleClose();
  };

  const handleSubmit = async (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setOnSubmit(true);
    if (badTypeScore === '') {
      return;
    }
    handleClose();
    const body = {
      students: Array.isArray(data) ? data.filter((s: any) => s && s.id) : [],
      image: imgSrc,
      badnessScore: badTypeScore,
      badnessDetail: details,
      badDate: selectedDate,
      createdBy: auth?.user?.id,
      updatedBy: auth?.user?.id,
    };

    const toastId = toast.info('กำลังบันทึกข้อมูล...', {
      autoClose: false,
      hideProgressBar: true,
    });
    await createBadnessGroup(body).then((res: any) => {
      if (res?.name !== 'AxiosError') {
        toast.dismiss(toastId);
        toast.success('บันทึกข้อมูลสำเร็จ');
        // clear form
        setImgSrc('');
        setBadTypeScore('');
        setDetails('');
        setOnSubmit(false);
        handleSusses();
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
    <Dialog
      fullWidth
      open={onOpen}
      maxWidth='sm'
      scroll='body'
      onClose={onHandleClose}
      slots={{ transition: Transition }}
    >
      <DialogContent sx={{ pb: { xs: 3, sm: 5 }, px: { xs: 2.5, sm: 5 }, pt: { xs: 5, sm: 7 }, position: 'relative' }}>
        <IconButton
          id='record-badness-group-close-button'
          aria-label='ปิด'
          size='small'
          onClick={onHandleClose}
          sx={{ position: 'absolute', right: '1rem', top: '1rem' }}
        >
          <Icon icon='mdi:close' />
        </IconButton>
        <Box sx={{ mb: 4, textAlign: 'center' }}>
          <Typography variant='h5' sx={{ mb: 3 }}>
            บันทึกพฤติกรรมที่ไม่เหมาะสม
          </Typography>
        </Box>
        <Grid container spacing={{ xs: 2.5, sm: 3 }}>
          <Grid size={12}>
            <Grid container spacing={{ xs: 2.5, sm: 3 }}>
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
                <BadnessScoreField
                  value={badTypeScore}
                  showError={onSubmit && !badTypeScore}
                  onChange={handleInputChange}
                />
              </Grid>
              <Grid size={12}>
                <AppTextField
                  multiline
                  minRows={2}
                  maxRows={5}
                  name='details'
                  label='รายละเอียดของพฤติกรรมที่ไม่เหมาะสม'
                  value={details}
                  autoComplete='off'
                  onChange={handleInputChange}
                  placeholder='รายละเอียดของพฤติกรรมที่ไม่เหมาะสม'
                />
              </Grid>

              <Grid sx={{ mt: 4.8, mb: 3 }} size={12}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {imgSrc && <ImgStyled src={imgSrc} alt='รูปที่แนบ' />}
                  <Box>
                    <Button
                      loading={loadingImg}
                      startIcon={<Icon icon={'uil:image-upload'} />}
                      id='record-badness-group-upload-image-button'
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
                        id='record-badness-group-remove-image-button'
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
      <DialogActions sx={{ px: { xs: 2.5, sm: 5 }, pb: { xs: 3, sm: 5 }, justifyContent: 'center', flexWrap: 'wrap', gap: 1 }}>
        <Button id='record-badness-group-save-button' variant='contained' sx={{ mr: 1 }} onClick={handleSubmit}>
          บันทึกพฤติกรรม
        </Button>
        <Button id='record-badness-group-cancel-button' variant='outlined' color='secondary' onClick={onHandleClose}>
          ยกเลิก
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DialogAddGroup;
