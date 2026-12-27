import { useRef, type ChangeEvent } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';

import Icon from '@/@core/components/icon';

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

const StudentListToolbar = ({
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
    <Box
      id='student-list-tools-surface'
      sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', gap: 1, mb: 4 }}
    >
      {onBulkPromote && (
        <Button
          id='bulk-promote-button'
          size='small'
          startIcon={<Icon icon='tabler:arrow-up' />}
          disabled={isPromoting}
          onClick={onBulkPromote}
        >
          เลื่อนชั้นนักเรียน
        </Button>
      )}
      {onBulkGraduate && (
        <Button
          id='bulk-graduate-button'
          size='small'
          startIcon={<Icon icon='tabler:school' />}
          onClick={onBulkGraduate}
        >
          จบการศึกษาทั้งห้อง
        </Button>
      )}
      {canImportStudents && (
        <>
          <input ref={fileInputRef} hidden type='file' accept='.xlsx' onChange={handleFileChange} />
          <Button
            id='download-student-template-button'
            size='small'
            startIcon={<Icon icon='tabler:file-download' />}
            disabled={isSpreadsheetBusy}
            onClick={() => void onDownloadTemplate()}
          >
            ดาวน์โหลดแบบฟอร์ม
          </Button>
          <Button
            id='import-student-button'
            size='small'
            startIcon={<Icon icon='tabler:file-import' />}
            disabled={isSpreadsheetBusy}
            onClick={handleSelectImportFile}
          >
            นำเข้า Excel
          </Button>
          <Button
            id='export-student-button'
            size='small'
            startIcon={<Icon icon='tabler:file-export' />}
            disabled={isSpreadsheetBusy || !hasStudents}
            onClick={() => void onExportStudents()}
          >
            ส่งออก Excel
          </Button>
        </>
      )}
      {onDeleteAll && (
        <Button
          id='delete-all-students-button'
          size='small'
          color='error'
          startIcon={<Icon icon='tabler:trash' />}
          disabled={isDeleting}
          onClick={onDeleteAll}
        >
          ลบนักเรียนทั้งห้อง
        </Button>
      )}
      <Button
        id='add-student-button'
        component={Link}
        href='/apps/student/add'
        variant='contained'
        startIcon={<Icon icon='tabler:plus' />}
      >
        เพิ่มนักเรียน
      </Button>
    </Box>
  );
};

export default StudentListToolbar;
