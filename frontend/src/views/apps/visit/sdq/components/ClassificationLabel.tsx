import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { SDQ_CLASSIFICATION_INFO, type SdqClassification } from '@/views/apps/visit/sdq/sdq-constants';

const CLASSIFICATION_CHIP_COLOR = { borderline: 'warning', abnormal: 'error' } as const;

const ClassificationLabel = ({ classification, label }: { classification: SdqClassification; label?: string }) => {
  const text = label ?? SDQ_CLASSIFICATION_INFO[classification].label;

  return classification === 'normal' ? (
    <Typography variant='body2'>{text}</Typography>
  ) : (
    <Chip size='small' color={CLASSIFICATION_CHIP_COLOR[classification]} label={text} sx={{ color: 'common.black' }} />
  );
};

export default ClassificationLabel;
