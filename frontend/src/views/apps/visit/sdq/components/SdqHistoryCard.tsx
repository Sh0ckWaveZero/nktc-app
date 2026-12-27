import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Collapse from '@mui/material/Collapse';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ChevronDown from 'mdi-material-ui/ChevronDown';
import ChevronUp from 'mdi-material-ui/ChevronUp';
import ClassificationLabel from '@/views/apps/visit/sdq/components/ClassificationLabel';
import SubscaleLabel from '@/views/apps/visit/sdq/components/SubscaleLabel';
import { SDQ_SUBSCALE_ORDER, SDQ_SUBSCALES } from '@/views/apps/visit/sdq/sdq-constants';
import { rebuildResultFromRecord, type SdqAssessmentRecord } from '@/views/apps/visit/sdq/sdq-scoring';

interface SdqHistoryCardProps {
  index: number;
  record: SdqAssessmentRecord;
  isExpanded: boolean;
  onToggle: () => void;
}

const SdqHistoryCard = ({ index, record, isExpanded, onToggle }: SdqHistoryCardProps) => {
  const result = rebuildResultFromRecord(record);

  return (
    <Card id={`sdq-history-card-${index}`} variant='outlined'>
      <CardActionArea id={`sdq-history-toggle-${index}`} aria-expanded={isExpanded} onClick={onToggle} sx={{ p: 4 }}>
        <Stack direction='row' spacing={3} sx={{ alignItems: 'center' }}>
          <Typography sx={{ flex: 1 }}>
            {new Date(record.assessmentDate).toLocaleDateString('th-TH', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
              timeZone: 'Asia/Bangkok',
            })}
          </Typography>
          <ClassificationLabel classification={result.totalClassification} />
          <Typography sx={{ fontWeight: 500 }}>{result.totalDifficulty}/40</Typography>
          {isExpanded ? <ChevronUp /> : <ChevronDown />}
        </Stack>
      </CardActionArea>

      <Collapse in={isExpanded} timeout='auto'>
        <Grid container spacing={3} sx={{ px: 4, pb: 4 }}>
          {SDQ_SUBSCALE_ORDER.map((key) => {
            const { score, classification } = result.subscales[key];

            return (
              <Grid key={key} size={{ xs: 6, sm: 4, md: 2.4 }}>
                <Typography variant='caption'>{SDQ_SUBSCALES[key].nameTh}</Typography>
                <Typography sx={{ fontWeight: 500 }}>{score}/10</Typography>
                <SubscaleLabel subscaleKey={key} classification={classification} />
              </Grid>
            );
          })}
        </Grid>
      </Collapse>
    </Card>
  );
};

export default SdqHistoryCard;
