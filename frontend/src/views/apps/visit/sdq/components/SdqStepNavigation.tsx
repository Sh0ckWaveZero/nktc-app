import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Step from '@mui/material/Step';
import StepButton from '@mui/material/StepButton';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';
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

export const SdqVerticalSteps = ({ answers, activeStep, onStepChange }: SdqStepNavigationProps) => (
  <Stepper
    nonLinear
    activeStep={activeStep}
    orientation='vertical'
    sx={{ '& .MuiStepLabel-label.MuiStepLabel-label': { fontWeight: 400 } }}
  >
    {SDQ_SUBSCALE_ORDER.map((key, index) => {
      const { answered, total } = getStepProgress(key, answers);

      return (
        <Step key={key} completed={answered === total}>
          <StepButton
            id={`sdq-step-button-${key}`}
            onClick={() => onStepChange(index)}
            optional={
              <Typography variant='caption'>
                {answered}/{total}
              </Typography>
            }
          >
            {SDQ_SUBSCALES[key].nameTh}
          </StepButton>
        </Step>
      );
    })}
  </Stepper>
);

export const SdqStepChips = ({ answers, activeStep, onStepChange }: SdqStepNavigationProps) => (
  <Stack direction='row' useFlexGap spacing={1} sx={{ mb: 3, flexWrap: 'wrap' }}>
    {SDQ_SUBSCALE_ORDER.map((key, index) => {
      const { answered, total } = getStepProgress(key, answers);

      return (
        <Chip
          key={key}
          id={`sdq-step-chip-${key}`}
          label={`${SDQ_SUBSCALES[key].nameTh} ${answered}/${total}`}
          variant={activeStep === index ? 'filled' : 'outlined'}
          color={activeStep === index ? 'primary' : 'default'}
          onClick={() => onStepChange(index)}
        />
      );
    })}
  </Stack>
);
