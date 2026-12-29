import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import SdqQuestionCard from '@/views/apps/visit/sdq/components/SdqQuestionCard';
import SdqStepNavigation from '@/views/apps/visit/sdq/components/SdqStepNavigation';
import { SDQ_QUESTIONS, SDQ_SUBSCALE_ORDER, SDQ_SUBSCALES } from '@/views/apps/visit/sdq/sdq-constants';
import { countAnswered, getSubscaleQuestions, type SdqAnswers } from '@/views/apps/visit/sdq/sdq-scoring';
import { ChevronLeft, ChevronRight } from '@/@core/components/icon/lucide';

interface SdqQuestionnaireProps {
  answers: SdqAnswers;
  activeStep: number;
  onStepChange: (step: number) => void;
  onAnswer: (questionNumber: number, value: number) => void;
  onCalculate: () => void;
}

const SdqQuestionnaire = ({ answers, activeStep, onStepChange, onAnswer, onCalculate }: SdqQuestionnaireProps) => {
  const answeredCount = countAnswered(answers);
  const subscaleKey = SDQ_SUBSCALE_ORDER[activeStep];
  const questionOffset = SDQ_SUBSCALE_ORDER.slice(0, activeStep).reduce(
    (total, key) => total + getSubscaleQuestions(key).length,
    0,
  );

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'minmax(16rem, 23%) minmax(0,1fr)' },
        gap: 4,
        alignItems: 'start',
      }}
    >
      <Card variant='outlined' sx={{ p: 3, position: { lg: 'sticky' }, top: { lg: 80 } }}>
        <Box sx={{ px: 2, py: 2 }}>
          <Typography variant='subtitle1' sx={{ mb: 2, fontWeight: 600 }}>
            ตอบแล้ว {answeredCount} จาก {SDQ_QUESTIONS.length} ข้อ
          </Typography>
          <LinearProgress
            id='sdq-progress'
            aria-label='จำนวนข้อที่ตอบแล้ว'
            variant='determinate'
            value={(answeredCount / SDQ_QUESTIONS.length) * 100}
          />
        </Box>
        <SdqStepNavigation answers={answers} activeStep={activeStep} onStepChange={onStepChange} />
      </Card>
      <Card variant='outlined' sx={{ containerType: 'inline-size' }}>
        <Stack
          direction='row'
          sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, px: { xs: 3, sm: 5 }, py: 4 }}
        >
          <Typography component='h2' variant='h6'>
            {SDQ_SUBSCALES[subscaleKey].nameTh}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ whiteSpace: 'nowrap' }}>
            ด้านที่ {activeStep + 1} จาก {SDQ_SUBSCALE_ORDER.length}
          </Typography>
        </Stack>
        <Box>
          {getSubscaleQuestions(subscaleKey).map((question, index) => (
            <SdqQuestionCard
              key={question.number}
              questionNumber={question.number}
              displayNumber={questionOffset + index + 1}
              questionText={question.text}
              selectedValue={answers[question.number]}
              onSelect={onAnswer}
            />
          ))}
        </Box>
        <Stack
          direction='row'
          sx={{
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            p: 3,
            gap: 2,
            borderTop: 1,
            borderColor: 'divider',
            bgcolor: 'action.hover',
          }}
        >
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
      </Card>
    </Box>
  );
};

export default SdqQuestionnaire;
