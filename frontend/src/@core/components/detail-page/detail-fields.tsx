'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import type { DetailFieldsProps } from './types';

/** รายการคู่ชื่อฟิลด์-ค่าแบบ dl เรียงสองคอลัมน์บนจอกว้าง ค่าว่างให้ผู้เรียกส่ง '-' มาเอง */
const DetailFields = ({ items }: DetailFieldsProps) => (
  <Box
    component='dl'
    sx={{
      m: 0,
      display: 'grid',
      gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' },
      columnGap: { xs: 4, sm: 8 },
      rowGap: { xs: 3, sm: 4 },
    }}
  >
    {items.map((field) => (
      <Box key={field.label} sx={{ gridColumn: field.fullWidth ? '1 / -1' : undefined }}>
        <Typography component='dt' variant='body2' color='text.secondary'>
          {field.label}
        </Typography>
        <Typography component='dd' variant='body1' sx={{ m: 0, overflowWrap: 'anywhere' }}>
          {field.value}
        </Typography>
      </Box>
    ))}
  </Box>
);

export default DetailFields;
