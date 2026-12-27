import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import ChevronLeft from 'mdi-material-ui/ChevronLeft';
import ChevronRight from 'mdi-material-ui/ChevronRight';
import SdqQuestionCard from '@/views/apps/visit/sdq/components/SdqQuestionCard';
import { SdqStepChips, SdqVerticalSteps } from '@/views/apps/visit/sdq/components/SdqStepNavigation';
import { SDQ_QUESTIONS, SDQ_SUBSCALE_ORDER, SDQ_SUBSCALES } from '@/views/apps/visit/sdq/sdq-constants';
import { countAnswered, getSubscaleQuestions, type SdqAnswers } from '@/views/apps/visit/sdq/sdq-scoring';

interface SdqQuestionnaireProps {
  answers: SdqAnswers;
  activeStep: number;
  onStepChange: (step: number) => void;
  onAnswer: (questionNumber: number, value: number) => void;
  onCalculate: () => void;
}

const SdqQuestionnaire = ({ answers, activeStep, onStepChange, onAnswer, onCalculate }: SdqQuestionnaireProps) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const answeredCount = countAnswered(answers);
  const subscaleKey = SDQ_SUBSCALE_ORDER[activeStep];

  return (
    <Box>
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant='body2' sx={{ mb: 2 }}>
            ตอบแล้ว {answeredCount} จาก {SDQ_QUESTIONS.length} ข้อ
          </Typography>
          <LinearProgress
            id='sdq-progress'
            aria-label='จำนวนข้อที่ตอบแล้ว'
            variant='determinate'
            value={(answeredCount / SDQ_QUESTIONS.length) * 100}
          />
        </CardContent>
      </Card>

      <Grid container spacing={4}>
        {/* Stepper sidebar */}
        {!isMobile ? (
          <Grid size={{ md: 3 }}>
            <Card sx={{ position: 'sticky', top: 80 }}>
              <CardContent>
                <SdqVerticalSteps answers={answers} activeStep={activeStep} onStepChange={onStepChange} />
              </CardContent>
            </Card>
          </Grid>
        ) : null}

        {/* Questions area */}
        <Grid size={{ xs: 12, md: 9 }}>
          {/* Mobile step selector */}
          {isMobile ? <SdqStepChips answers={answers} activeStep={activeStep} onStepChange={onStepChange} /> : null}

          <Typography variant='h6' sx={{ mb: 3 }}>
            ด้านที่ {activeStep + 1}: {SDQ_SUBSCALES[subscaleKey].nameTh}
          </Typography>

          <Stack spacing={3}>
            {getSubscaleQuestions(subscaleKey).map((question) => (
              <SdqQuestionCard
                key={question.number}
                questionNumber={question.number}
                questionText={question.text}
                selectedValue={answers[question.number]}
                onSelect={onAnswer}
              />
            ))}
          </Stack>

          {/* Navigation buttons */}
          <Stack direction='row' sx={{ justifyContent: 'space-between', mt: 4, gap: 2 }}>
            <Button
              id='sdq-step-back-button'
              variant='outlined'
              onClick={() => onStepChange(activeStep - 1)}
              disabled={activeStep === 0}
              startIcon={<ChevronLeft />}
            >
              ย้อนกลับ
            </Button>

            {activeStep < SDQ_SUBSCALE_ORDER.length - 1 ? (
              <Button
                id='sdq-step-next-button'
                variant='contained'
                onClick={() => onStepChange(activeStep + 1)}
                endIcon={<ChevronRight />}
              >
                ถัดไป
              </Button>
            ) : (
              <Button
                id='sdq-calculate-button'
                variant='contained'
                onClick={onCalculate}
                disabled={answeredCount !== SDQ_QUESTIONS.length}
              >
                ดูผลประเมิน
              </Button>
            )}
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SdqQuestionnaire;
