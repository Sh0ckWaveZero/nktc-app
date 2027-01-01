import { memo } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';

/** รูปย่อผลเยี่ยมบ้านในตาราง (image preview cell) แสดงได้สูงสุด 3 รูป ไม่มีรูปแสดงขีด */
const VisitImagePreviewCell = memo(({ row }: { row: TeacherVisitStudentRow }) => {
  if (!row.images.filter(Boolean).length) {
    return <Typography variant='body2'>-</Typography>;
  }
  return (
    <Stack direction='row' spacing={1} sx={{ alignItems: 'center' }}>
      {row.images
        .filter(Boolean)
        .slice(0, 3)
        .map((image, index) => (
          <Box
            key={`${row.id}-image-${index}`}
            component='img'
            src={image}
            alt={`รูปเยี่ยมบ้าน ${row.fullName} รูปที่ ${index + 1}`}
            sx={{
              width: 48,
              height: 36,
              borderRadius: 'var(--shape-surface, 8px)',
              objectFit: 'cover',
            }}
          />
        ))}
    </Stack>
  );
});

VisitImagePreviewCell.displayName = 'VisitImagePreviewCell';

export default VisitImagePreviewCell;
