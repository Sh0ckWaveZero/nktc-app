'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';

import DetailNav from './detail-nav';
import { DETAIL_NAV } from './constants';
import useScrollSpy from './use-scroll-spy';
import type { DetailLayoutProps } from './types';

/** โครงหน้าดูรายละเอียดสองคอลัมน์ นำทางส่วนซ้าย sticky บนจอใหญ่ และการ์ดส่วนข้อมูลซ้อนกันฝั่งขวา */
const DetailLayout = ({ id, ariaLabel, groups, children }: DetailLayoutProps) => {
  const sectionIds = groups.flatMap((group) => group.items.map((item) => item.id));
  const activeId = useScrollSpy(sectionIds);

  return (
    <Box
      id={id}
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          lg: `${DETAIL_NAV.width}px minmax(0, 1fr)`,
        },
        columnGap: 6,
        rowGap: { xs: 2, lg: 0 },
        alignItems: 'start',
      }}
    >
      <DetailNav groups={groups} activeId={activeId} ariaLabel={ariaLabel} id={id ? `${id}-nav` : undefined} />
      <Stack spacing={{ xs: 4, md: 6 }} sx={{ minWidth: 0 }}>
        {children}
      </Stack>
    </Box>
  );
};

export default DetailLayout;
