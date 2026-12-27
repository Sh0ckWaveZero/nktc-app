import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { SDQ_ANSWER_OPTIONS } from '@/views/apps/visit/sdq/sdq-constants';

interface SdqQuestionCardProps {
  questionNumber: number;
  questionText: string;
  selectedValue: number | undefined;
  onSelect: (questionNumber: number, value: number) => void;
}

const SdqQuestionCard = ({ questionNumber, questionText, selectedValue, onSelect }: SdqQuestionCardProps) => (
  <Card id={`sdq-question-card-${questionNumber}`}>
    <CardContent>
      <Stack id={`sdq-question-label-${questionNumber}`} direction='row' spacing={2} sx={{ mb: 2 }}>
        <Typography>{questionNumber}.</Typography>
        <Typography>{questionText}</Typography>
      </Stack>

      <RadioGroup
        id={`sdq-question-options-${questionNumber}`}
        aria-labelledby={`sdq-question-label-${questionNumber}`}
        row
        value={selectedValue ?? ''}
        onChange={(_, val) => onSelect(questionNumber, Number(val))}
        sx={{ columnGap: 4 }}
      >
        {SDQ_ANSWER_OPTIONS.map((option) => (
          <FormControlLabel
            key={option.value}
            value={option.value}
            control={<Radio id={`sdq-question-${questionNumber}-option-${option.value}`} size='small' />}
            label={option.label}
          />
        ))}
      </RadioGroup>
    </CardContent>
  </Card>
);

export default SdqQuestionCard;
