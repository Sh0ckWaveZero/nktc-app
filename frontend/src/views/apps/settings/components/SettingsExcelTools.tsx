'use client';

import { useRef, type ChangeEvent, type ReactNode } from 'react';

import Divider from '@mui/material/Divider';

import { DatabaseExportOutline, FileDownloadOutline, FileImportOutline } from '@/@core/components/icon/lucide';
import { RowActionMenuItem } from '@/@core/components/data-grid/row-actions';
import { ListToolsMenu } from '@/@core/components/toolbar';

import type { SettingsExcel } from '../hooks/useSettingsExcel';
import type { SettingsEntity } from '../settings.utils';
import ImportResultDialog from './ImportResultDialog';

// MenuItemBody ของ RowActionMenuItem เป็น flex row ที่ไม่มี gap ไอคอนจึงต้องมี margin ขวาเอง
const TOOL_ICON_SX = { mr: 2 } as const;
const OTHER_TOOL_BUSY_REASON = 'กำลังดำเนินการอื่นอยู่';

interface SettingsExcelToolsProps {
  entity: SettingsEntity;
  excel: SettingsExcel;
  hasRows: boolean;
  onExport: () => void;
  /** เครื่องมือที่อยู่ก่อนกลุ่ม Excel ในเมนู เช่น เลื่อนชั้นนักเรียนของหน้าห้องเรียน แล้วคั่นด้วยเส้นแบ่งอัตโนมัติ */
  prepend?: ReactNode;
}

/**
 * เครื่องมือ Excel ของหน้าตั้งค่า วาดเป็นตัวเลือกในเมนู "จัดการข้อมูล" เดียวกับหน้าครูและหน้านักเรียน
 * ช่องเลือกไฟล์ต้องเป็น sibling ของ ListToolsMenu เพราะเมนู mount เฉพาะตอนเปิด (change จึงมาไม่ถึง)
 */
const SettingsExcelTools = ({ entity, excel, hasRows, onExport, prepend }: SettingsExcelToolsProps) => {
  const importing = `${entity.key}s.create` as const;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleImportFile = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    event.target.value = '';

    if (selectedFile) {
      void excel.importFile(selectedFile);
    }
  };

  const handleSelectImportFile = () => {
    fileInputRef.current?.click();
  };

  return (
    <>
      <input
        id={`${entity.key}-import-file`}
        ref={fileInputRef}
        hidden
        type='file'
        accept='.xlsx'
        onChange={handleImportFile}
      />
      <ListToolsMenu id={`${entity.key}-tools-menu-button`}>
        {prepend}
        {prepend && (
          /* เส้นแบ่งต้องเป็น li ที่ไม่มีบทบาท ไม่งั้น ul[role="menu"] จะมี hr เป็นลูก ธีมให้ margin 16px จึงลดเหลือ 4px ให้พอดีเมนู */
          <Divider component='li' role='presentation' sx={{ my: 1 }} />
        )}
        <RowActionMenuItem
          permission={importing}
          id={`download-${entity.key}-template-button`}
          enabled={!excel.isBusy}
          disabledReason={OTHER_TOOL_BUSY_REASON}
          icon={<FileDownloadOutline fontSize='small' sx={TOOL_ICON_SX} />}
          label='ดาวน์โหลดแบบฟอร์ม'
          onSelect={excel.downloadTemplate}
        />
        <RowActionMenuItem
          permission={importing}
          id={`import-${entity.key}-button`}
          enabled={!excel.isBusy}
          disabledReason={OTHER_TOOL_BUSY_REASON}
          icon={<FileImportOutline fontSize='small' sx={TOOL_ICON_SX} />}
          label='นำเข้า Excel'
          onSelect={handleSelectImportFile}
        />
        <RowActionMenuItem
          id={`export-${entity.key}-button`}
          enabled={!excel.isBusy && hasRows}
          disabledReason={hasRows ? OTHER_TOOL_BUSY_REASON : 'ไม่มีข้อมูลสำหรับส่งออก'}
          icon={<DatabaseExportOutline fontSize='small' sx={TOOL_ICON_SX} />}
          label='ส่งออก Excel'
          onSelect={onExport}
        />
      </ListToolsMenu>
      <ImportResultDialog
        entity={entity}
        open={excel.isImportResultOpen}
        result={excel.importResult}
        onClose={excel.closeImportResult}
      />
    </>
  );
};

export default SettingsExcelTools;
