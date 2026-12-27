import Divider from '@mui/material/Divider';
import { useRef, type ChangeEvent } from 'react';
import {
  DatabaseExportOutline,
  DeleteOutline,
  FileDownloadOutline,
  FileImportOutline,
  RiArrowUpLine,
  RiGraduationCapLine,
} from '@/@core/components/icon/lucide';
import { RowActionMenuItem } from '@/@core/components/data-grid/row-actions';
import { ListToolsMenu } from '@/@core/components/toolbar';

export interface StudentListToolbarProps {
  hasStudents: boolean;
  onImportStudents: (file: File | null) => Promise<void>;
  onDownloadTemplate: () => Promise<void>;
  onExportStudents: () => Promise<void>;
  onBulkGraduate?: () => void;
  onBulkPromote?: () => void;
  onDeleteAll?: () => void;
  canImportStudents: boolean;
  isImportingStudents: boolean;
  isDownloadingTemplate: boolean;
  isExportingStudents: boolean;
  isPromoting?: boolean;
  isDeleting?: boolean;
}

// MenuItemBody ของ RowActionMenuItem เป็น flex row ที่ไม่มี gap ไอคอนจึงต้องมี margin ขวาเอง
const TOOL_ICON_SX = { mr: 2 };
const OTHER_TOOL_BUSY_REASON = 'กำลังดำเนินการอื่นอยู่';

/**
 * เมนูเครื่องมือของหน้ารายการนักเรียน (จัดการข้อมูล) ทุกเครื่องมือมีไอคอนและชื่อในเมนูเดียว ไม่เป็นปุ่มแยก
 * แสดงเฉพาะเครื่องมือที่มี handler หรือสิทธิ์ เครื่องมือเรียนกับไฟล์ Excel มาก่อน ส่วนเครื่องมือทำลายข้อมูลอยู่ท้ายสุดหลังเส้นคั่น
 */
const StudentListToolsMenu = ({
  hasStudents,
  onImportStudents,
  onDownloadTemplate,
  onExportStudents,
  onBulkGraduate,
  onBulkPromote,
  onDeleteAll,
  canImportStudents,
  isImportingStudents,
  isDownloadingTemplate,
  isExportingStudents,
  isPromoting,
  isDeleting,
}: StudentListToolbarProps) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isSpreadsheetBusy = isImportingStudents || isDownloadingTemplate || isExportingStudents;

  const handleSelectImportFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;

    void onImportStudents(file);
    event.target.value = '';
  };

  return (
    <>
      {/* ช่องเลือกไฟล์ต้องอยู่นอกเมนู เพราะเมนู mount เฉพาะตอนเปิด (change จึงมาไม่ถึง) และ ul[role="menu"] รับได้เฉพาะ menuitem เป็นลูก */}
      {canImportStudents && <input ref={fileInputRef} hidden type='file' accept='.xlsx' onChange={handleFileChange} />}
      <ListToolsMenu id='student-tools-menu-button'>
        {onBulkPromote && (
          <RowActionMenuItem
            id='bulk-promote-button'
            enabled={!isPromoting}
            disabledReason='กำลังเลื่อนชั้น...'
            icon={<RiArrowUpLine fontSize='small' sx={TOOL_ICON_SX} />}
            label='เลื่อนชั้นนักเรียน'
            onSelect={onBulkPromote}
          />
        )}
        {onBulkGraduate && (
          <RowActionMenuItem
            id='bulk-graduate-button'
            icon={<RiGraduationCapLine fontSize='small' sx={TOOL_ICON_SX} />}
            label='จบการศึกษาทั้งห้อง'
            onSelect={onBulkGraduate}
          />
        )}
        {canImportStudents && (
          <>
            <RowActionMenuItem
              id='download-student-template-button'
              enabled={!isSpreadsheetBusy}
              disabledReason={OTHER_TOOL_BUSY_REASON}
              icon={<FileDownloadOutline fontSize='small' sx={TOOL_ICON_SX} />}
              label='ดาวน์โหลดแบบฟอร์ม'
              onSelect={() => void onDownloadTemplate()}
            />
            <RowActionMenuItem
              id='import-student-button'
              enabled={!isSpreadsheetBusy}
              disabledReason={OTHER_TOOL_BUSY_REASON}
              icon={<FileImportOutline fontSize='small' sx={TOOL_ICON_SX} />}
              label='นำเข้า Excel'
              onSelect={handleSelectImportFile}
            />
            <RowActionMenuItem
              id='export-student-button'
              enabled={!isSpreadsheetBusy && hasStudents}
              disabledReason={hasStudents ? OTHER_TOOL_BUSY_REASON : 'ไม่มีข้อมูลนักเรียน'}
              icon={<DatabaseExportOutline fontSize='small' sx={TOOL_ICON_SX} />}
              label='ส่งออก Excel'
              onSelect={() => void onExportStudents()}
            />
          </>
        )}
        {onDeleteAll && (
          <>
            {/* เส้นแบ่งต้องเป็น li ที่ไม่มีบทบาท ไม่งั้น ul[role="menu"] จะมี hr เป็นลูก ธีมให้ margin 16px จึงลดเหลือ 4px ให้พอดีเมนู */}
            <Divider component='li' role='presentation' sx={{ my: 1 }} />
            <RowActionMenuItem
              id='delete-all-students-button'
              enabled={!isDeleting}
              disabledReason='กำลังลบ...'
              icon={<DeleteOutline fontSize='small' sx={TOOL_ICON_SX} />}
              label='ลบนักเรียนทั้งห้อง'
              onSelect={onDeleteAll}
              destructive
            />
          </>
        )}
      </ListToolsMenu>
    </>
  );
};

export default StudentListToolsMenu;
