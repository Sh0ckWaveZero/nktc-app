'use client';

import { useRef, type ChangeEvent } from 'react';

import Button from '@mui/material/Button';

import Icon from '@/@core/components/icon';

import type { SettingsExcel } from '../hooks/useSettingsExcel';
import type { SettingsEntity } from '../settings.utils';
import ImportResultDialog from './ImportResultDialog';

interface SettingsExcelToolsProps {
  entity: SettingsEntity;
  excel: SettingsExcel;
  hasRows: boolean;
  onExport: () => void;
}

const SettingsExcelTools = ({ entity, excel, hasRows, onExport }: SettingsExcelToolsProps) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleImportFile = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    event.target.value = '';

    if (selectedFile) {
      void excel.importFile(selectedFile);
    }
  };

  return (
    <>
      <Button
        id={`download-${entity.key}-template-button`}
        size='small'
        startIcon={<Icon icon='tabler:file-download' />}
        disabled={excel.isBusy}
        onClick={excel.downloadTemplate}
      >
        ดาวน์โหลดแบบฟอร์ม
      </Button>
      <Button
        id={`import-${entity.key}-button`}
        size='small'
        startIcon={<Icon icon='tabler:file-import' />}
        disabled={excel.isBusy}
        onClick={() => fileInputRef.current?.click()}
      >
        นำเข้า Excel
      </Button>
      <Button
        id={`export-${entity.key}-button`}
        size='small'
        startIcon={<Icon icon='tabler:file-export' />}
        disabled={excel.isBusy || !hasRows}
        onClick={onExport}
      >
        ส่งออก Excel
      </Button>
      <input
        id={`${entity.key}-import-file`}
        ref={fileInputRef}
        hidden
        type='file'
        accept='.xlsx'
        onChange={handleImportFile}
      />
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
