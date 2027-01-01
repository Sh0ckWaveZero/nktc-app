import { useState, type ChangeEvent } from 'react';
import { toast } from 'react-toastify';

import httpClient from '@/@core/utils/http';
import { authConfig } from '@/configs/auth';
import { fetchAllTeachers, useImportTeachers, type TeacherImportResult } from '@/hooks/queries';
import { getErrorMessage } from '@/views/apps/teacher/list/utils/getErrorMessage';
import { getStatusLabel } from '@/views/apps/settings/settings.utils';
import type { Teacher } from '@/views/apps/teacher/list/utils/teacherUtils';

const fileToBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result;

      if (typeof result !== 'string') {
        reject(new Error('ไม่สามารถอ่านไฟล์ได้'));
        return;
      }

      const [, base64] = result.split(',');
      resolve(base64 || '');
    };

    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์ได้'));
    reader.readAsDataURL(file);
  });

const formatExportBirthDate = (value?: Date | string | null) => {
  if (!value) return '';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return date.toISOString().slice(0, 10);
};

interface UseTeacherSpreadsheetParams {
  searchValue: string;
  totalCount: number;
}

/** ดาวน์โหลดแบบฟอร์ม ส่งออก และนำเข้ารายชื่อครูด้วยไฟล์ Excel */
export const useTeacherSpreadsheet = ({ searchValue, totalCount }: UseTeacherSpreadsheetParams) => {
  const [isDownloadingTemplate, setIsDownloadingTemplate] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [importResult, setImportResult] = useState<TeacherImportResult | null>(null);
  const [isImportResultOpen, setIsImportResultOpen] = useState(false);
  const { mutate: importTeachers, isPending: isImporting } = useImportTeachers();

  const handleDownloadTemplate = async () => {
    try {
      setIsDownloadingTemplate(true);
      const { data } = await httpClient.get(`${authConfig.teacherEndpoint}/download-template`, {
        responseType: 'arraybuffer',
      });

      const blob = new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = 'teacher_template.xlsx';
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

  const handleExport = async () => {
    if (totalCount === 0) {
      toast.warning('ไม่มีข้อมูลครู/บุคลากรสำหรับส่งออก');
      return;
    }

    try {
      setIsExporting(true);
      // ตารางเก็บได้แค่หน้าที่เปิดอยู่ จึงขอครูที่ตรงกับคำค้นหาทุกคนจาก server ตอน export
      const [XLSX, exportTeachers] = await Promise.all([import('xlsx'), fetchAllTeachers<Teacher>(searchValue.trim())]);

      if (exportTeachers.length === 0) {
        toast.warning('ไม่มีข้อมูลครู/บุคลากรสำหรับส่งออก');
        return;
      }

      const worksheet = XLSX.utils.json_to_sheet(
        exportTeachers.map((teacher) => ({
          ชื่อผู้ใช้: teacher.user?.username || '',
          รหัสครู: teacher.teacherId || '',
          คำนำหน้า: teacher.user?.account?.title || '',
          ชื่อ: teacher.user?.account?.firstName || '',
          นามสกุล: teacher.user?.account?.lastName || '',
          เลขบัตรประชาชน: teacher.user?.account?.idCard || '',
          วันเกิด: formatExportBirthDate(teacher.user?.account?.birthDate),
          อีเมล: teacher.user?.email || '',
          เบอร์โทร: teacher.user?.account?.phone || '',
          ตำแหน่ง: teacher.jobTitle || '',
          วิทยฐานะ: teacher.academicStanding || '',
          สถานะ: getStatusLabel(teacher.status),
        })),
      );
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'ครูและบุคลากร');
      XLSX.writeFile(workbook, `teachers_${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (error) {
      toast.error(getErrorMessage(error, 'ไม่สามารถส่งออกข้อมูลครู/บุคลากรได้'));
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    event.target.value = '';

    if (!selectedFile) {
      return;
    }

    if (!selectedFile.name.toLowerCase().endsWith('.xlsx')) {
      toast.error('รองรับเฉพาะไฟล์ .xlsx');
      return;
    }

    try {
      const file = await fileToBase64(selectedFile);

      importTeachers(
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
            toast.error(getErrorMessage(error, 'ไม่สามารถนำเข้าข้อมูลครู/บุคลากรได้'));
          },
        },
      );
    } catch (error) {
      toast.error(getErrorMessage(error, 'ไม่สามารถอ่านไฟล์นำเข้าได้'));
    }
  };

  return {
    importResult,
    isImportResultOpen,
    isDownloadingTemplate,
    isExporting,
    isImporting,
    handleDownloadTemplate,
    handleExport,
    handleImportFile,
    closeImportResult: () => setIsImportResultOpen(false),
  };
};
