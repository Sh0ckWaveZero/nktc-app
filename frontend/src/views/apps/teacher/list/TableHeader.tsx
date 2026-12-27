'use client';

import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import InputAdornment from '@mui/material/InputAdornment';
import { visuallyHidden } from '@mui/utils';
import { SectionBox } from '@/@core/components/filter-panel';
import { AppFilterTextField } from '@/@core/components/form';
import {
  CalendarRefreshOutline,
  DatabaseExportOutline,
  FileDownloadOutline,
  FileImportOutline,
  Magnify,
} from '@/@core/components/icon/lucide';
import { RowActionMenuItem } from '@/@core/components/data-grid/row-actions';
import { ListToolbar, ListToolsMenu } from '@/@core/components/toolbar';

interface TableHeaderProps {
  value: string;
  handleFilter: (val: string) => void;
  onDownloadTemplate: () => void;
  onResetLoginDays: () => void;
  onExport: () => void;
  onImportClick: () => void;
  isDownloadingTemplate: boolean;
  isResettingLoginDays: boolean;
  isExporting: boolean;
  isImporting: boolean;
  showResetLoginDays: boolean;
  canExport: boolean;
  canResetLoginDays: boolean;
}

// MenuItemBody ของ RowActionMenuItem เป็น flex row ที่ไม่มี gap ไอคอนจึงต้องมี margin ขวาเอง
const TOOL_ICON_SX = { mr: 2 };
const OTHER_TOOL_BUSY_REASON = 'กำลังดำเนินการอื่นอยู่';

const getActiveStatus = ({
  isDownloadingTemplate,
  isResettingLoginDays,
  isExporting,
  isImporting,
}: Pick<
  TableHeaderProps,
  'isDownloadingTemplate' | 'isResettingLoginDays' | 'isExporting' | 'isImporting'
>): string => {
  if (isDownloadingTemplate) return 'กำลังดาวน์โหลดแบบฟอร์ม';
  if (isImporting) return 'กำลังนำเข้าข้อมูล';
  if (isExporting) return 'กำลังส่งออกข้อมูล';
  if (isResettingLoginDays) return 'กำลังรีเซตวันเข้าใช้งาน';

  return '';
};

const TableHeader = ({
  value,
  handleFilter,
  onDownloadTemplate,
  onResetLoginDays,
  onExport,
  onImportClick,
  isDownloadingTemplate,
  isResettingLoginDays,
  isExporting,
  isImporting,
  showResetLoginDays,
  canExport,
  canResetLoginDays,
}: TableHeaderProps) => {
  const busy = isDownloadingTemplate || isResettingLoginDays || isExporting || isImporting;

  // RowActionMenuItem ไม่มี aria-label ใช้ label เป็นชื่อ accessible ส่วน state (กำลังทำ หรือเหตุผลที่ปิด) อยู่ใน tooltip เท่านั้น
  // และถูก screen reader อ่านต่อท้ายชื่อผ่าน visually hidden ที่ตัวมันวาดเองเมื่อปิดอยู่
  const exportDisabledReason = isExporting
    ? 'กำลังส่งออก...'
    : !canExport
      ? 'ไม่มีข้อมูลสำหรับส่งออก'
      : OTHER_TOOL_BUSY_REASON;
  const resetDisabledReason = isResettingLoginDays
    ? 'กำลังรีเซ็ต...'
    : !canResetLoginDays
      ? 'ไม่มีข้อมูลครู'
      : OTHER_TOOL_BUSY_REASON;

  return (
    <Box sx={{ px: { xs: 3, sm: 4, lg: 5 }, pt: { xs: 4, sm: 5 }, pb: { xs: 3, sm: 4 } }}>
      <SectionBox id='teacher-list-toolbar-surface'>
        <Box component='span' role='status' sx={visuallyHidden}>
          {getActiveStatus({ isDownloadingTemplate, isResettingLoginDays, isExporting, isImporting })}
        </Box>
        <ListToolbar id='teacher-list-toolbar-row'>
          <AppFilterTextField
            id='teacher-search-input'
            size='small'
            label='ค้นหาครู / บุคลากร'
            value={value}
            placeholder='ค้นหา ชื่อ, นามสกุล, ชื่อผู้ใช้'
            onChange={(e) => handleFilter(e.target.value)}
            enterKeyHint='search'
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position='start'>
                    <Magnify sx={{ fontSize: '1.1rem' }} />
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              width: { xs: '100%', md: 360 },
              flex: { xs: '1 1 auto', md: '0 1 360px' },
            }}
          />
          <ListToolsMenu id='teacher-tools-menu-button'>
            <RowActionMenuItem
              id='download-teacher-template-button'
              enabled={!busy}
              disabledReason={OTHER_TOOL_BUSY_REASON}
              icon={<FileDownloadOutline fontSize='small' sx={TOOL_ICON_SX} />}
              label='ดาวน์โหลดแบบฟอร์ม'
              onSelect={onDownloadTemplate}
            />
            <RowActionMenuItem
              id='import-teacher-button'
              enabled={!busy}
              disabledReason={OTHER_TOOL_BUSY_REASON}
              icon={<FileImportOutline fontSize='small' sx={TOOL_ICON_SX} />}
              label='นำเข้าข้อมูลครู (.xlsx)'
              onSelect={onImportClick}
            />
            <RowActionMenuItem
              id='export-teacher-button'
              enabled={!busy && canExport}
              disabledReason={exportDisabledReason}
              icon={<DatabaseExportOutline fontSize='small' sx={TOOL_ICON_SX} />}
              label='ส่งออกข้อมูลครู (.xlsx)'
              onSelect={onExport}
            />
            {showResetLoginDays && (
              <>
                {/* เส้นแบ่งต้องเป็น li ที่ไม่มีบทบาท ไม่งั้น ul[role="menu"] จะมี hr เป็นลูก ธีมให้ margin 16px จึงลดเหลือ 4px ให้พอดีเมนู */}
                <Divider component='li' role='presentation' sx={{ my: 1 }} />
                <RowActionMenuItem
                  id='reset-teacher-login-days-button'
                  enabled={!busy && canResetLoginDays}
                  disabledReason={resetDisabledReason}
                  icon={<CalendarRefreshOutline fontSize='small' sx={TOOL_ICON_SX} />}
                  label='รีเซ็ตวันเข้าใช้งาน'
                  onSelect={onResetLoginDays}
                />
              </>
            )}
          </ListToolsMenu>
        </ListToolbar>
      </SectionBox>
    </Box>
  );
};

export default TableHeader;
