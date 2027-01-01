'use client';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import CustomAvatar from '@/@core/components/mui/avatar';
import { DETAIL_SECTION_SCROLL_MARGIN_TOP } from './constants';
import type { DetailSectionProps } from './types';

/** การ์ดส่วนข้อมูลของหน้าดูรายละเอียด มีหัวไอคอนกับชื่อ เนื้อหา และแถวปุ่มท้ายการ์ดเมื่อมี actions */
const DetailSection = ({ id, icon, color = 'primary', title, description, actions, children }: DetailSectionProps) => (
  <Card
    component='section'
    id={id}
    aria-labelledby={`${id}-title`}
    sx={{
      overflow: 'hidden',
      scrollMarginTop: {
        xs: DETAIL_SECTION_SCROLL_MARGIN_TOP.phone,
        sm: DETAIL_SECTION_SCROLL_MARGIN_TOP.tablet,
        lg: DETAIL_SECTION_SCROLL_MARGIN_TOP.desktop,
      },
    }}
  >
    <Box sx={{ p: { xs: 4, sm: 5 }, pb: { xs: 2, sm: 3 }, display: 'flex', columnGap: 2.5, alignItems: 'flex-start' }}>
      <CustomAvatar aria-hidden variant='rounded' skin='light' color={color} sx={{ width: 40, height: 40 }}>
        {icon}
      </CustomAvatar>
      <Stack sx={{ minWidth: 0, gap: 0.5 }}>
        <Typography id={`${id}-title`} variant='h6' component='h2'>
          {title}
        </Typography>
        {description && <Typography variant='body2'>{description}</Typography>}
      </Stack>
    </Box>
    <Box sx={{ px: { xs: 4, sm: 5 }, pb: { xs: 4, sm: 5 } }}>{children}</Box>
    {actions && (
      <Box
        sx={{
          borderTop: '1px solid',
          borderColor: 'divider',
          px: { xs: 4, sm: 5 },
          py: { xs: 3, sm: 4 },
          display: 'flex',
          justifyContent: 'flex-end',
          flexWrap: 'wrap',
          gap: 1.5,
        }}
      >
        {actions}
      </Box>
    )}
  </Card>
);

export default DetailSection;
