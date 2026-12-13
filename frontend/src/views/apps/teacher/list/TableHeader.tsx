'use client';

import { SectionBox } from '@/@core/components/filter-panel';
import { AppSearchTextField, AppContainedButton } from '@/@core/components/form';
import { ToolButton, ToolButtonSlot, ToolDivider } from '@/@core/components/toolbar';
import Box from '@mui/material/Box';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import { alpha } from '@mui/material/styles';
import { visuallyHidden } from '@mui/utils';
import {
  AccountPlusOutline,
  CalendarRefreshOutline,
  DatabaseExportOutline,
  FileDownloadOutline,
  FileImportOutline,
  Magnify,
} from 'mdi-material-ui';

const TOOLBAR_RADIUS = 14;
const TOOL_ICON_FONT_SIZE = 18;

interface TableHeaderProps {
  value: string;
  toggle: () => void;
  handleFilter: (val: string) => void;
  onDownloadTemplate: () => void;
  onResetLoginDays: () => void;
  onExport: () => void;
  onImportClick: () => void;
  onAddIntent?: () => void;
  isDownloadingTemplate: boolean;
  isResettingLoginDays: boolean;
  isExporting: boolean;
  isImporting: boolean;
  showResetLoginDays: boolean;
  canExport: boolean;
  canResetLoginDays: boolean;
}

// ปุ่มที่ disabled บอกสถานะด้วยภาพอย่างเดียว จึงประกาศให้ screen reader รู้ว่าเครื่องมือไหนกำลังทำงาน
const getActiveStatus = ({
  isDownloadingTemplate,
  isResettingLoginDays,
  isExporting,
  isImporting,
}: Pick<
  TableHeaderProps,
  'isDownloadingTemplate' | 'isResettingLoginDays' | 'isExporting' | 'isImporting'
>): string => {
  if (isDownloadingTemplate) return 'กำลังดาวน์โหลด Template';
  if (isImporting) return 'กำลังนำเข้าข้อมูล';
  if (isExporting) return 'กำลัง export ข้อมูล';
  if (isResettingLoginDays) return 'กำลังรีเซตวันเข้าใช้งาน';

  return '';
};

const TableHeader = ({
  value,
  toggle,
  handleFilter,
  onDownloadTemplate,
  onResetLoginDays,
  onExport,
  onImportClick,
  onAddIntent,
  isDownloadingTemplate,
  isResettingLoginDays,
  isExporting,
  isImporting,
  showResetLoginDays,
  canExport,
  canResetLoginDays,
}: TableHeaderProps) => {
  const busy = isDownloadingTemplate || isResettingLoginDays || isExporting || isImporting;

  // tooltip ให้ผู้ใช้ที่เห็นภาพ และเป็นชื่อของปุ่มให้ screen reader ด้วยข้อความเดียวกัน
  const downloadLabel = isDownloadingTemplate ? 'กำลังดาวน์โหลด...' : 'ดาวน์โหลด Template';
  const importLabel = isImporting ? 'กำลังนำเข้า...' : 'นำเข้าข้อมูล (.xlsx)';
  const exportLabel = isExporting ? 'กำลัง export...' : !canExport ? 'ไม่มีข้อมูลสำหรับ export' : 'Export ข้อมูล (.xlsx)';
  const resetLabel = isResettingLoginDays
    ? 'กำลังรีเซตวันเข้าใช้งาน...'
    : !canResetLoginDays
      ? 'ไม่มีข้อมูลครูสำหรับรีเซต'
      : 'รีเซตวันเข้าใช้งานของครูทั้งหมด';

  return (
    <Box sx={{ px: { xs: 3, sm: 4, lg: 5 }, pb: { xs: 3, sm: 4 } }}>
      <SectionBox id='teacher-list-toolbar-surface'>
        <Box component='span' role='status' sx={visuallyHidden}>
          {getActiveStatus({ isDownloadingTemplate, isResettingLoginDays, isExporting, isImporting })}
        </Box>
        <Stack
          id='teacher-list-toolbar-row'
          direction={{ xs: 'column', sm: 'row' }}
          sx={{
            alignItems: { xs: 'stretch', sm: 'center' },
            justifyContent: 'space-between',
            gap: { xs: 1.75, sm: 2 },
          }}
        >
          {/* label แยกจากช่อง เพราะ placeholder หายไปเมื่อกรอกข้อความแล้ว */}
          <Box component='label' htmlFor='teacher-search-input' sx={visuallyHidden}>
            ค้นหาครู / บุคลากร
          </Box>
          <AppSearchTextField
            id='teacher-search-input'
            size='small'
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

          <Stack direction='row' sx={{ alignItems: 'center', gap: 1.5, ml: { sm: 'auto' } }}>
            <Box
              id='teacher-list-tools-surface'
              sx={{
                display: 'inline-flex',
                alignItems: 'stretch',
                overflow: 'hidden',
                borderRadius: TOOLBAR_RADIUS,
                bgcolor: (theme) =>
                  theme.palette.mode === 'dark'
                    ? alpha(theme.palette.background.paper, 0.04)
                    : alpha(theme.palette.background.paper, 0.98),
                border: (theme) =>
                  `1px solid ${alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.24 : 0.18)}`,
                boxShadow: (theme) =>
                  theme.palette.mode === 'dark'
                    ? `inset 0 1px 0 ${alpha(theme.palette.common.white, 0.04)}`
                    : `0 8px 20px ${alpha(theme.palette.primary.main, 0.06)}`,
                width: { xs: '100%', sm: 'auto' },
              }}
            >
              {/* describeChild ให้ tooltip บรรยายตัวช่อง (span) ไม่ใช่ตั้งชื่อให้มัน ชื่อของปุ่มมาจาก aria-label ของปุ่มเอง */}
              <Tooltip title={downloadLabel} describeChild>
                <ToolButtonSlot>
                  <ToolButton
                    id='download-teacher-template-button'
                    size='small'
                    disabled={busy}
                    onClick={onDownloadTemplate}
                    aria-label={downloadLabel}
                  >
                    <FileDownloadOutline sx={{ fontSize: TOOL_ICON_FONT_SIZE }} />
                  </ToolButton>
                </ToolButtonSlot>
              </Tooltip>

              {showResetLoginDays && (
                <>
                  <ToolDivider />

                  <Tooltip title={resetLabel} describeChild>
                    <ToolButtonSlot>
                      <ToolButton
                        id='reset-teacher-login-days-button'
                        size='small'
                        disabled={busy || !canResetLoginDays}
                        onClick={onResetLoginDays}
                        aria-label={resetLabel}
                      >
                        <CalendarRefreshOutline sx={{ fontSize: TOOL_ICON_FONT_SIZE }} />
                      </ToolButton>
                    </ToolButtonSlot>
                  </Tooltip>
                </>
              )}

              <ToolDivider />

              <Tooltip title={importLabel} describeChild>
                <ToolButtonSlot>
                  <ToolButton
                    id='import-teacher-button'
                    size='small'
                    disabled={busy}
                    onClick={onImportClick}
                    aria-label={importLabel}
                  >
                    <FileImportOutline sx={{ fontSize: TOOL_ICON_FONT_SIZE }} />
                  </ToolButton>
                </ToolButtonSlot>
              </Tooltip>

              <ToolDivider />

              <Tooltip title={exportLabel} describeChild>
                <ToolButtonSlot>
                  <ToolButton
                    id='export-teacher-button'
                    size='small'
                    disabled={busy || !canExport}
                    onClick={onExport}
                    aria-label={exportLabel}
                  >
                    <DatabaseExportOutline sx={{ fontSize: TOOL_ICON_FONT_SIZE }} />
                  </ToolButton>
                </ToolButtonSlot>
              </Tooltip>
            </Box>

            <AppContainedButton
              id='add-teacher-button'
              variant='contained'
              disableElevation
              onClick={toggle}
              onMouseEnter={onAddIntent}
              onFocus={onAddIntent}
              onTouchStart={onAddIntent}
              startIcon={<AccountPlusOutline />}
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            >
              เพิ่มครู / บุคลากร
            </AppContainedButton>
          </Stack>
        </Stack>
      </SectionBox>
    </Box>
  );
};

export default TableHeader;
