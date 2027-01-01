import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import { Check } from 'lucide-react';
import { SDQ_SUBSCALE_ORDER, SDQ_SUBSCALES, type SdqSubscaleKey } from '@/views/apps/visit/sdq/sdq-constants';
import { getSubscaleQuestions, type SdqAnswers } from '@/views/apps/visit/sdq/sdq-scoring';

interface SdqStepNavigationProps {
  answers: SdqAnswers;
  activeStep: number;
  onStepChange: (step: number) => void;
}

const getStepProgress = (subscaleKey: SdqSubscaleKey, answers: SdqAnswers) => {
  const questions = getSubscaleQuestions(subscaleKey);
  return {
    answered: questions.filter((question) => answers[question.number] !== undefined).length,
    total: questions.length,
  };
};

const SdqStepNavigation = ({ answers, activeStep, onStepChange }: SdqStepNavigationProps) => (
  <Box component='nav' aria-label='ด้านที่ประเมิน' sx={{ mt: 2 }}>
    <Select
      fullWidth
      size='small'
      value={activeStep}
      inputProps={{ 'aria-label': 'เลือกด้านที่ประเมิน' }}
      onChange={(e) => onStepChange(Number(e.target.value))}
      sx={{ display: { xs: 'flex', md: 'none' } }}
    >
      {SDQ_SUBSCALE_ORDER.map((key, index) => {
        const { answered, total } = getStepProgress(key, answers);
        return (
          <MenuItem key={key} value={index}>
            {index + 1}. {SDQ_SUBSCALES[key].nameTh} ({answered}/{total})
          </MenuItem>
        );
      })}
    </Select>
    <Box sx={{ display: { xs: 'none', md: 'grid' }, gap: 1 }}>
      {SDQ_SUBSCALE_ORDER.map((key, index) => {
        const { answered, total } = getStepProgress(key, answers);
        const active = index === activeStep;
        const complete = answered === total;
        return (
          <ButtonBase
            key={key}
            id={`sdq-step-button-${key}`}
            aria-current={active ? 'step' : undefined}
            onClick={() => onStepChange(index)}
            sx={{
              display: 'grid',
              gridTemplateColumns: 'auto 1fr auto',
              gap: 2,
              textAlign: 'left',
              px: 2,
              py: 2.5,
              minHeight: 48,
              borderRadius: 1,
              color: active ? 'primary.main' : 'text.primary',
              bgcolor: active ? 'action.selected' : 'transparent',
              '&:hover': { bgcolor: 'action.hover' },
              '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main' },
            }}
          >
            <Box
              component='span'
              sx={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                bgcolor: active ? 'primary.main' : 'action.hover',
                color: active ? 'primary.contrastText' : complete ? 'success.main' : 'text.secondary',
              }}
            >
              {complete ? <Check size={16} aria-hidden /> : index + 1}
            </Box>
            <Typography component='span' variant='body2' sx={{ fontWeight: active ? 600 : 400 }}>
              {SDQ_SUBSCALES[key].nameTh}
            </Typography>
            <Typography component='span' variant='caption' color='text.secondary'>
              {answered}/{total}
            </Typography>
          </ButtonBase>
        );
      })}
    </Box>
  </Box>
);
export default SdqStepNavigation;
