import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { ImageOutline } from '@/@core/components/icon/lucide';

interface VisitImageDropZoneProps {
  imageCount: number;
  disabled: boolean;
  onAddImage: (file: File | undefined) => void;
}

const VisitImageDropZone = ({ imageCount, disabled, onAddImage }: VisitImageDropZoneProps) => {
  const [isDragging, setIsDragging] = useState(false);

  return (
    <Box
      id='visit-image-drop-zone'
      component='label'
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragEnter={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) onAddImage(file);
      }}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1,
        p: 3,
        borderRadius: 'var(--shape-control, 6px)',
        border: (theme) => `2px dashed ${alpha(theme.palette.primary.main, isDragging ? 0.6 : 0.22)}`,
        bgcolor: (theme) =>
          alpha(theme.palette.primary.main, isDragging ? (theme.palette.mode === 'dark' ? 0.14 : 0.06) : 0),
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'all 160ms ease',
      }}
    >
      <ImageOutline sx={{ fontSize: '2rem', color: isDragging ? 'primary.main' : 'text.disabled' }} />
      <Typography variant='body2' sx={{ color: isDragging ? 'primary.main' : 'text.secondary' }}>
        {isDragging ? 'วางรูปที่นี่' : 'ลากวางรูป หรือคลิกเพื่อเลือก'}
      </Typography>
      <Typography variant='caption'>เพิ่มแล้ว {imageCount} จาก 3 รูป</Typography>
      <input
        id='visit-image-add-input'
        hidden
        type='file'
        accept='image/*'
        disabled={disabled}
        onChange={(event) => {
          onAddImage(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
    </Box>
  );
};

export default VisitImageDropZone;
