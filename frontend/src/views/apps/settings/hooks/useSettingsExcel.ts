import { useState } from 'react';
import { toast } from 'react-toastify';

import httpClient from '@/@core/utils/http';

import { fileToBase64, getErrorMessage, type SettingsEntity } from '../settings.utils';

export interface SettingsImportResult {
  message: string;
  total: number;
  imported: number;
  updated: number;
  failed: number;
  errors: { row: number; message: string }[];
}

interface UseSettingsExcelOptions {
  entity: SettingsEntity;
  endpoint?: string;
  importMutation: {
    isPending: boolean;
    mutate: (
      variables: { file: string },
      options: { onSuccess: (result: SettingsImportResult) => void; onError: (error: unknown) => void },
    ) => void;
  };
}

/** Excel template download, import and export for one settings list. */
export const useSettingsExcel = ({ entity, endpoint, importMutation }: UseSettingsExcelOptions) => {
  const [isDownloadingTemplate, setIsDownloadingTemplate] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [importResult, setImportResult] = useState<SettingsImportResult | null>(null);
  const [isImportResultOpen, setIsImportResultOpen] = useState(false);

  const downloadTemplate = async () => {
    try {
      setIsDownloadingTemplate(true);
      const { data } = await httpClient.get(`${endpoint}/download-template`, {
        responseType: 'arraybuffer',
      });

      const blob = new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = `${entity.key}_template.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(getErrorMessage(error, 'ไม่สามารถดาวน์โหลดแบบฟอร์มได้'));
    } finally {
      setIsDownloadingTemplate(false);
    }
  };

  const exportRows = async (rows: Record<string, string>[]) => {
    if (rows.length === 0) {
      toast.warning(`ไม่มีข้อมูล${entity.label}สำหรับส่งออก`);
      return;
    }

    try {
      setIsExporting(true);
      const XLSX = await import('xlsx');
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows), entity.fullLabel);
      XLSX.writeFile(workbook, `${entity.key}s_${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (error) {
      toast.error(getErrorMessage(error, `ไม่สามารถส่งออกข้อมูล${entity.label}ได้`));
    } finally {
      setIsExporting(false);
    }
  };

  const importFile = async (selectedFile: File) => {
    if (!selectedFile.name.toLowerCase().endsWith('.xlsx')) {
      toast.error('รองรับเฉพาะไฟล์ .xlsx');
      return;
    }

    try {
      const file = await fileToBase64(selectedFile);

      importMutation.mutate(
        { file },
        {
          onSuccess: (result) => {
            setImportResult(result);
            setIsImportResultOpen(true);

            if (result.failed > 0 || result.imported === 0) {
              toast.warning(result.message);
              return;
            }

            toast.success(result.message);
          },
          onError: (error) => {
            toast.error(getErrorMessage(error, `ไม่สามารถนำเข้าข้อมูล${entity.label}ได้`));
          },
        },
      );
    } catch (error) {
      toast.error(getErrorMessage(error, 'ไม่สามารถอ่านไฟล์นำเข้าได้'));
    }
  };

  return {
    isBusy: isDownloadingTemplate || isExporting || importMutation.isPending,
    importResult,
    isImportResultOpen,
    closeImportResult: () => setIsImportResultOpen(false),
    downloadTemplate,
    exportRows,
    importFile,
  };
};

export type SettingsExcel = ReturnType<typeof useSettingsExcel>;
