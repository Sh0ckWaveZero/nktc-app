import { useState } from 'react';
import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';
import { TYPE_SCALE } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { ImageOutline } from '@/@core/components/icon/lucide';

interface VisitImageDropZoneProps {
  disabled: boolean;
  onAddImage: (file: File | undefined) => void;
}

/** The next empty photo slot: tap to pick a photo or drop one on it. */
const VisitImageDropZone = ({ disabled, onAddImage }: VisitImageDropZoneProps) => {
  const [isDragging, setIsDragging] = useState(false);

  const setDragging = (event: React.DragEvent, dragging: boolean) => {
    event.preventDefault();
    setIsDragging(dragging);
  };

  return (
    <Box
      id='visit-image-drop-zone'
      component='label'
      onDragOver={(event) => setDragging(event, true)}
      onDragLeave={(event) => setDragging(event, false)}
      onDrop={(event) => {
        setDragging(event, false);
        const file = event.dataTransfer.files?.[0];
        if (file && !disabled) onAddImage(file);
      }}
      sx={(theme) => ({
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1,
        aspectRatio: '4 / 3',
        border: '1px dashed',
        borderColor: isDragging ? 'primary.main' : 'text.disabled',
        borderRadius: SHAPE_TOKENS.surface,
        bgcolor: isDragging ? alpha(theme.palette.primary.main, 0.08) : 'transparent',
        color: isDragging ? 'primary.main' : 'text.secondary',
        fontSize: TYPE_SCALE.label.size,
        cursor: disabled ? 'not-allowed' : 'pointer',
        '&:hover': { bgcolor: 'action.hover' },
        '&:focus-within': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
      })}
    >
      <ImageOutline />
      {isDragging ? 'วางรูปที่นี่' : 'เพิ่มรูป'}
      <Box
        id='visit-image-add-input'
        component='input'
        type='file'
        accept='image/*'
        disabled={disabled}
        onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
          onAddImage(event.target.files?.[0]);
          event.target.value = '';
        }}
        sx={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
      />
    </Box>
  );
};

export default VisitImageDropZone;
