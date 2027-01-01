import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ClassificationLabel from '@/views/apps/visit/sdq/components/ClassificationLabel';
import SubscaleLabel from '@/views/apps/visit/sdq/components/SubscaleLabel';
import {
  SDQ_CLASSIFICATION_INFO,
  SDQ_SUBSCALE_ORDER,
  SDQ_SUBSCALES,
  type SdqClassification,
  type SdqSubscaleKey,
} from '@/views/apps/visit/sdq/sdq-constants';
import type { SdqAssessmentResult } from '@/views/apps/visit/sdq/sdq-scoring';

interface SubscaleResultCardProps {
  subscaleKey: SdqSubscaleKey;
  score: number;
  classification: SdqClassification;
}

const SubscaleResultCard = ({ subscaleKey, score, classification }: SubscaleResultCardProps) => (
  <Card id={`sdq-subscale-result-${subscaleKey}`} sx={{ height: '100%' }}>
    <CardContent>
      <Typography variant='body2'>{SDQ_SUBSCALES[subscaleKey].nameTh}</Typography>
      <Typography variant='h5' sx={{ my: 1 }}>
        {score}/10
      </Typography>
      <SubscaleLabel subscaleKey={subscaleKey} classification={classification} />
    </CardContent>
  </Card>
);

interface SdqResultPanelProps {
  result: SdqAssessmentResult;
  isSaving: boolean;
  isSaved: boolean;
  onReset: () => void;
  onSave: () => void;
}

const SdqResultPanel = ({ result, isSaving, isSaved, onReset, onSave }: SdqResultPanelProps) => (
  <Box>
    <Card sx={{ mb: 4 }}>
      <CardContent>
        <Typography variant='body2'>ผลคะแนนรวมพฤติกรรมที่เป็นปัญหา</Typography>
        <Stack direction='row' spacing={3} sx={{ alignItems: 'center', my: 1 }}>
          <Typography variant='h4'>{result.totalDifficulty}/40</Typography>
          <ClassificationLabel classification={result.totalClassification} />
        </Stack>
        <Typography>{SDQ_CLASSIFICATION_INFO[result.totalClassification].description}</Typography>
      </CardContent>
    </Card>

    <Grid container spacing={3} sx={{ mb: 4 }}>
      {SDQ_SUBSCALE_ORDER.map((key) => (
        <Grid key={key} size={{ xs: 12, sm: 6, md: 2.4 }}>
          <SubscaleResultCard
            subscaleKey={key}
            score={result.subscales[key].score}
            classification={result.subscales[key].classification}
          />
        </Grid>
      ))}
    </Grid>

    <Card sx={{ mb: 4 }}>
      <CardContent>
        <Typography variant='h6'>คำแนะนำ</Typography>
        <Box component='ul' sx={{ m: 0, mt: 2, pl: 5 }}>
          {result.recommendations.map((rec) => (
            <Typography key={rec} component='li' sx={{ mb: 1 }}>
              {rec}
            </Typography>
          ))}
        </Box>
      </CardContent>
    </Card>

    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'flex-end' }}>
      <Button id='sdq-reset-button' variant='outlined' onClick={onReset}>
        ประเมินใหม่
      </Button>
      <Button
        id='sdq-save-result-button'
        variant='contained'
        onClick={onSave}
        disabled={isSaving || isSaved}
        startIcon={isSaving ? <CircularProgress size={16} color='inherit' /> : undefined}
      >
        {isSaving ? 'กำลังบันทึก...' : isSaved ? 'บันทึกแล้ว' : 'บันทึกผลประเมิน'}
      </Button>
    </Stack>
  </Box>
);

export default SdqResultPanel;
