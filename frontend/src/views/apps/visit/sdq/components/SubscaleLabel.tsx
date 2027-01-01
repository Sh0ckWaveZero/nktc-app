import ClassificationLabel from '@/views/apps/visit/sdq/components/ClassificationLabel';
import {
  SDQ_CLASSIFICATION_INFO,
  type SdqClassification,
  type SdqSubscaleKey,
} from '@/views/apps/visit/sdq/sdq-constants';

const getSubscaleLabel = (subscaleKey: SdqSubscaleKey, classification: SdqClassification): string => {
  if (subscaleKey === 'prosocial') {
    return classification === 'normal' ? 'มีจุดแข็ง' : 'ไม่มีจุดแข็ง';
  }

  return SDQ_CLASSIFICATION_INFO[classification].label;
};

interface SubscaleLabelProps {
  subscaleKey: SdqSubscaleKey;
  classification: SdqClassification;
}

const SubscaleLabel = ({ subscaleKey, classification }: SubscaleLabelProps) => (
  <ClassificationLabel classification={classification} label={getSubscaleLabel(subscaleKey, classification)} />
);

export default SubscaleLabel;
