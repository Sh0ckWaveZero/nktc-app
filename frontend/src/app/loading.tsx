'use client';

import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';

/** แสดงโครงหน้าระหว่างโหลดได้แม้ Next.js ยังไม่ได้สร้าง root providers */
export default function Loading() {
  return (
    <Stack role='status' aria-label='กำลังเตรียมหน้า' spacing={4} sx={{ p: 4 }}>
      <Skeleton variant='rounded' height={56} />
      <Skeleton variant='text' width='35%' height={36} />
      <Skeleton variant='rounded' height={240} />
    </Stack>
  );
}
