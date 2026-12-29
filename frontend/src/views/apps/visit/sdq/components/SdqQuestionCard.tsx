import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { SDQ_ANSWER_OPTIONS } from '@/views/apps/visit/sdq/sdq-constants';

interface SdqQuestionCardProps {
  questionNumber: number;
  displayNumber: number;
  questionText: string;
  selectedValue: number | undefined;
  onSelect: (questionNumber: number, value: number) => void;
}

const SdqQuestionCard = ({
  questionNumber,
  displayNumber,
  questionText,
  selectedValue,
  onSelect,
}: SdqQuestionCardProps) => (
  <Box
    id={`sdq-question-card-${questionNumber}`}
    sx={{
      display: 'grid',
      alignItems: 'center',
      gap: 2,
      px: { xs: 3, sm: 5 },
      py: 3,
      borderTop: 1,
      borderColor: 'divider',
      '@container (min-width: 46rem)': { gridTemplateColumns: 'minmax(0, 1fr) 23rem' },
    }}
  >
    <Stack id={`sdq-question-label-${questionNumber}`} direction='row' spacing={2} sx={{ alignItems: 'baseline' }}>
      <Typography color='text.secondary' sx={{ minWidth: '2ch', fontVariantNumeric: 'tabular-nums' }}>
        {displayNumber}.
      </Typography>
      <Typography>{questionText}</Typography>
    </Stack>

    <RadioGroup
      id={`sdq-question-options-${questionNumber}`}
      aria-labelledby={`sdq-question-label-${questionNumber}`}
      row
      value={selectedValue ?? ''}
      onChange={(_, val) => onSelect(questionNumber, Number(val))}
      sx={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 1 }}
    >
      {SDQ_ANSWER_OPTIONS.map((option) => (
        <FormControlLabel
          key={option.value}
          value={option.value}
          control={<Radio id={`sdq-question-${questionNumber}-option-${option.value}`} size='small' />}
          label={option.label}
          sx={{
            m: 0,
            px: 0.5,
            py: 1,
            minHeight: 44,
            border: 1,
            borderRadius: 1,
            justifyContent: 'center',
            borderColor: selectedValue === option.value ? 'primary.main' : 'divider',
            bgcolor: selectedValue === option.value ? 'action.selected' : 'transparent',
            color: selectedValue === option.value ? 'primary.main' : 'text.primary',
            '&:hover': { bgcolor: 'action.hover' },
            '&:has(:focus-visible)': { outline: '2px solid', outlineColor: 'primary.main' },
            '& .MuiRadio-root': { p: 0.75 },
            '& .MuiFormControlLabel-label': { fontSize: '0.875rem', textAlign: 'center' },
            '@container (max-width: 32rem)': { flexDirection: 'column' },
          }}
        />
      ))}
    </RadioGroup>
  </Box>
);

export default SdqQuestionCard;
