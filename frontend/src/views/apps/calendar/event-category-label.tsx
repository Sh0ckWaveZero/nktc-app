import { Box, Stack, Typography } from '@mui/material';

import type { CalendarEventCategory } from '@/types/apps/academic-calendar';
import { CALENDAR_EVENT_CATEGORIES } from '@/utils/academic-calendar';

export const CategoryDot = ({ category }: { category: CalendarEventCategory }) => (
  <Box
    aria-hidden
    component='span'
    sx={{
      width: 8,
      height: 8,
      flexShrink: 0,
      borderRadius: '50%',
      bgcolor: `${CALENDAR_EVENT_CATEGORIES[category].color}.main`,
    }}
  />
);

/** จุดสีกับชื่อประเภทกิจกรรม ใช้ทั้งในรายการกิจกรรมและคำอธิบายสี */
const EventCategoryLabel = ({ category }: { category: CalendarEventCategory }) => (
  <Stack component='span' direction='row' sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.5 }}>
    <CategoryDot category={category} />
    <Typography component='span' variant='caption' color='text.secondary'>
      {CALENDAR_EVENT_CATEGORIES[category].label}
    </Typography>
  </Stack>
);

export default EventCategoryLabel;
