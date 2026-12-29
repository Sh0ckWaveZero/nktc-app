import Box from '@mui/material/Box';
import { Camera, MapPin } from 'lucide-react';
import { TYPE_SCALE } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

interface VisitDetailEmptyProps {
  kind: 'map' | 'images';
}

const VisitDetailEmpty = ({ kind }: VisitDetailEmptyProps) => {
  const isMap = kind === 'map';
  const Icon = isMap ? MapPin : Camera;
  return (
    <Box
      id={isMap ? 'visit-detail-no-map-empty' : 'visit-detail-no-images-empty'}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        p: 4,
        bgcolor: 'action.hover',
        borderRadius: SHAPE_TOKENS.surface,
        color: 'text.secondary',
        fontSize: TYPE_SCALE.label.size,
      }}
    >
      <Icon size={20} aria-hidden />
      {isMap ? 'ยังไม่มีพิกัดบ้าน' : 'ยังไม่มีรูปบ้าน'}
    </Box>
  );
};

export default VisitDetailEmpty;
