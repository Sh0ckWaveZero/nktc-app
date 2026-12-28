import { useState } from 'react';
import { ArrowUpDown, ChevronsDownUp, ChevronsUpDown, Clock3, FilterX, Hash, Percent } from 'lucide-react';
import { Badge, Box, IconButton, Menu, MenuItem, TextField, Tooltip, Typography } from '@mui/material';

import type { AttendanceReportState } from './use-attendance-report';

const ATTENDANCE_SORTS = [
  ['name', 'ชื่อห้อง'],
  ['absent', 'ขาดเรียนมากสุด'],
  ['rate', '% มาเรียนสูงสุด'],
  ['low', '% มาเรียนต่ำสุด'],
];
const ACTIVITY_SORTS = [
  ['name', 'ชื่อห้อง'],
  ['absent', 'ไม่เข้าร่วมมากสุด'],
  ['rate', '% เข้าร่วมสูงสุด'],
  ['low', '% เข้าร่วมต่ำสุด'],
];

const SortMenu = ({ report }: { report: AttendanceReportState }) => {
  const { filters, isActivity } = report;
  const [sortAnchor, setSortAnchor] = useState<HTMLElement | null>(null);
  const sortOptions = isActivity ? ACTIVITY_SORTS : ATTENDANCE_SORTS;
  const sortAction = 'เรียงห้องตาม ' + (sortOptions.find(([key]) => key === filters.sort)?.[1] ?? 'ชื่อห้อง');
  return (
    <>
      <Tooltip title={sortAction} arrow>
        <IconButton
          id='admin-report-sort-button'
          aria-label={sortAction}
          aria-haspopup='menu'
          aria-expanded={!!sortAnchor}
          color={filters.sort === 'name' ? 'default' : 'primary'}
          onClick={(event) => setSortAnchor(event.currentTarget)}
        >
          <ArrowUpDown size={20} aria-hidden />
        </IconButton>
      </Tooltip>
      <Menu
        id='admin-report-sort-menu'
        anchorEl={sortAnchor}
        open={!!sortAnchor}
        onClose={() => setSortAnchor(null)}
        slotProps={{ list: { 'aria-labelledby': 'admin-report-sort-button' } }}
      >
        {sortOptions.map(([key, text]) => (
          <MenuItem
            key={key}
            role='menuitemradio'
            aria-checked={filters.sort === key}
            selected={filters.sort === key}
            onClick={() => {
              report.setSort(key);
              setSortAnchor(null);
            }}
          >
            {text}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

const PendingToggle = ({ report }: { report: AttendanceReportState }) => {
  const { isPendingOnly } = report.filters;
  const pendingCount = report.view.summaryRooms.length - report.view.checkedCount;
  return (
    <Tooltip title={isPendingOnly ? 'แสดงทุกห้องตามตัวกรอง' : 'เฉพาะห้องที่ยังไม่ได้เช็กชื่อ'} arrow>
      <IconButton
        aria-label='เฉพาะห้องที่ยังไม่ได้เช็กชื่อ'
        aria-pressed={isPendingOnly}
        onClick={report.togglePending}
        sx={{
          '&[aria-pressed="true"]': {
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            '&:hover': { bgcolor: 'primary.dark' },
            '&:focus-visible': { outlineColor: 'text.primary' },
          },
        }}
      >
        <Badge badgeContent={pendingCount} color='warning' invisible={isPendingOnly || !pendingCount} max={999}>
          <Clock3 size={21} aria-hidden />
        </Badge>
      </IconButton>
    </Tooltip>
  );
};

const DisplayToggles = ({ report }: { report: AttendanceReportState }) => {
  const { showPercent } = report;
  const { allOpen, levels } = report.view;
  const displayAction = showPercent ? 'แสดงจำนวน' : 'แสดงเปอร์เซ็นต์';
  const expandAction = allOpen ? 'ย่อทั้งหมด' : 'ขยายทั้งหมด';
  return (
    <>
      <Tooltip title={displayAction} arrow>
        <IconButton aria-label={displayAction} onClick={report.togglePercent}>
          {showPercent ? <Hash size={21} aria-hidden /> : <Percent size={21} aria-hidden />}
        </IconButton>
      </Tooltip>
      <Tooltip title={expandAction} arrow>
        <span>
          <IconButton aria-label={expandAction} disabled={!levels.length} onClick={report.toggleAll}>
            {allOpen ? <ChevronsDownUp size={21} aria-hidden /> : <ChevronsUpDown size={21} aria-hidden />}
          </IconButton>
        </span>
      </Tooltip>
    </>
  );
};

/** แถวค้นหา กรอง และเลือกการแสดงผล */
const ReportFilters = ({ report }: { report: AttendanceReportState }) => {
  const { search, year, department, sort } = report.filters;
  const { years, departments, summaryRooms, hasFilters } = report.view;
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 3, p: 4 }}>
      <TextField
        type='search'
        size='small'
        placeholder='ค้นหาห้องหรือแผนก'
        slotProps={{ htmlInput: { 'aria-label': 'ค้นหาห้องหรือแผนก' } }}
        value={search}
        onChange={(event) => report.setSearch(event.target.value)}
        sx={{ flex: { xs: '1 1 100%', sm: '0 1 280px' } }}
      />
      <TextField
        select
        size='small'
        value={year}
        onChange={(event) => report.setYear(event.target.value)}
        sx={{ minWidth: 130 }}
        slotProps={{ select: { displayEmpty: true, SelectDisplayProps: { 'aria-label': 'ชั้นปี' } } }}
      >
        <MenuItem value=''>ทุกชั้นปี</MenuItem>
        {years.map((item) => (
          <MenuItem key={item} value={item}>
            {item}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        size='small'
        value={department}
        onChange={(event) => report.setDepartment(event.target.value)}
        sx={{ flex: { xs: '1 1 150px', sm: '0 1 240px' }, minWidth: 0 }}
        slotProps={{ select: { displayEmpty: true, SelectDisplayProps: { 'aria-label': 'แผนก' } } }}
      >
        <MenuItem value=''>ทุกแผนก</MenuItem>
        {departments.map(([id, name]) => (
          <MenuItem key={id} value={id}>
            {name}
          </MenuItem>
        ))}
      </TextField>
      {(hasFilters || sort !== 'name') && (
        <Tooltip title='ล้างตัวกรอง' arrow>
          <IconButton aria-label='ล้างตัวกรอง' onClick={report.reset}>
            <FilterX size={20} aria-hidden />
          </IconButton>
        </Tooltip>
      )}
      <Typography role='status' variant='body2' color='text.secondary' sx={{ whiteSpace: 'nowrap', ml: 'auto' }}>
        {summaryRooms.length + ' ห้อง'}
      </Typography>
      <Box role='group' aria-label='การแสดงผลรายงาน' sx={{ display: 'flex', gap: 1 }}>
        <SortMenu report={report} />
        <PendingToggle report={report} />
        <DisplayToggles report={report} />
      </Box>
    </Box>
  );
};

export default ReportFilters;
