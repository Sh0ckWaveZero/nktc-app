'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Alert, Button, Skeleton, Stack } from '@mui/material';
import type { GridColDef } from '@mui/x-data-grid';
import { toast } from 'react-toastify';

import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { CalendarRange, FcCalendar } from '@/@core/components/icon/lucide';
import PageHeader from '@/@core/components/page-header';
import { ListAddButton } from '@/@core/components/toolbar';
import { useAcademicYear } from '@/context/academic-year-context';
import {
  useAcademicYearsManagement,
  useActivateAcademicYear,
  useCreateAcademicYear,
} from '@/hooks/queries/use-academic-years';
import { useSaveAcademicCalendarSettings } from '@/hooks/queries/useAcademicCalendar';
import Can from '@/layouts/components/acl/Can';
import type { AcademicCalendarSettings } from '@/types/apps/academic-calendar';
import type { AcademicYear } from '@/types/apps/academic-year';
import { createEmptyCalendarSettings } from '@/utils/academic-calendar';
import { getCalendarErrorMessage } from '@/views/apps/calendar/calendar-errors';
import TermSettingsDialog from '@/views/apps/calendar/term-settings-dialog';

import { getAcademicYearColumns } from './academic-year-columns';
import ActivateAcademicYearDialog from './activate-academic-year-dialog';
import CreateAcademicYearDialog from './create-academic-year-dialog';

type YearDialog =
  | { type: 'create' }
  | { type: 'activate'; year: AcademicYear }
  | { type: 'edit'; settings: AcademicCalendarSettings }
  | null;

const PAGE_SX = { gap: { xs: 4, md: 6 } } as const;

const AcademicYearSkeleton = () => (
  <Stack aria-busy='true' aria-label='กำลังโหลดปีการศึกษา' sx={PAGE_SX}>
    <Skeleton variant='rounded' height={120} />
    <Skeleton variant='rounded' height={320} />
  </Stack>
);

/** หน้าต่างที่เปิดอยู่และการบันทึกทั้งหมดของหน้าปีการศึกษา */
const useAcademicYearEditor = (management: ReturnType<typeof useAcademicYearsManagement>) => {
  const scope = useAcademicYear();
  const createYear = useCreateAcademicYear();
  const activateYear = useActivateAcademicYear();
  const saveCalendar = useSaveAcademicCalendarSettings();
  const [dialog, setDialog] = useState<YearDialog>(null);

  const create = async (input: AcademicCalendarSettings) => {
    try {
      await createYear.mutateAsync(input);
      setDialog(null);
      toast.success(`เพิ่มปีการศึกษา ${input.academicYear} แล้ว เปิดใช้ได้เมื่อพร้อม`);
    } catch (error) {
      toast.error(getCalendarErrorMessage(error, 'เพิ่มปีการศึกษาไม่สำเร็จ'));
    }
  };

  const activate = async () => {
    if (dialog?.type !== 'activate' || !management.data) return;
    const { academicYear } = dialog.year;
    try {
      await activateYear.mutateAsync({ academicYear, expectedVersion: management.data.version });
      scope.selectYear(null);
      setDialog(null);
      toast.success(`เปิดใช้ปีการศึกษา ${academicYear} แล้ว`);
      await scope.refresh();
    } catch (error) {
      toast.error(getCalendarErrorMessage(error, 'เปิดใช้ปีการศึกษาไม่สำเร็จ'));
      await management.refetch();
    }
  };

  const saveTerms = async (settings: AcademicCalendarSettings) => {
    try {
      await saveCalendar.mutateAsync(settings);
      setDialog(null);
      toast.success('บันทึกวันเปิดภาคเรียนแล้ว');
      await management.refetch();
    } catch (error) {
      toast.error(getCalendarErrorMessage(error, 'บันทึกวันเปิดภาคเรียนไม่สำเร็จ'));
    }
  };

  return {
    scope,
    dialog,
    setDialog,
    closeDialog: () => setDialog(null),
    create,
    activate,
    saveTerms,
    isCreating: createYear.isPending,
    isActivating: activateYear.isPending,
    isSavingTerms: saveCalendar.isPending,
  };
};

const AcademicYearDialogs = ({
  editor,
  activeAcademicYear,
  suggestedYear,
}: {
  editor: ReturnType<typeof useAcademicYearEditor>;
  activeAcademicYear: number;
  suggestedYear: number;
}) => {
  const { dialog, closeDialog } = editor;
  if (dialog?.type === 'create') {
    return (
      <CreateAcademicYearDialog
        activeAcademicYear={activeAcademicYear}
        suggestedYear={suggestedYear}
        isSaving={editor.isCreating}
        onClose={closeDialog}
        onSave={editor.create}
      />
    );
  }
  if (dialog?.type === 'activate') {
    return (
      <ActivateAcademicYearDialog
        academicYear={dialog.year.academicYear}
        activeAcademicYear={activeAcademicYear}
        isSaving={editor.isActivating}
        onClose={closeDialog}
        onConfirm={editor.activate}
      />
    );
  }
  if (dialog?.type === 'edit') {
    return (
      <TermSettingsDialog
        initialSettings={dialog.settings}
        isSaving={editor.isSavingTerms}
        onClose={closeDialog}
        onSave={editor.saveTerms}
      />
    );
  }
  return null;
};

const AcademicYearPage = () => {
  const management = useAcademicYearsManagement();
  const editor = useAcademicYearEditor(management);
  const { scope, setDialog } = editor;

  if (management.isPending) return <AcademicYearSkeleton />;
  if (management.isError) {
    return (
      <Alert
        severity='error'
        action={
          <Button id='retry-academic-years' color='inherit' size='small' onClick={() => void management.refetch()}>
            ลองอีกครั้ง
          </Button>
        }
      >
        โหลดข้อมูลปีการศึกษาไม่สำเร็จ
      </Alert>
    );
  }

  const { activeAcademicYear, years } = management.data;
  const suggestedYear = Math.max(activeAcademicYear, ...years.map((year) => year.academicYear)) + 1;

  return (
    <Stack id='academic-year-page' sx={PAGE_SX}>
      <PageHeader
        id='academic-year-header'
        title='ปีการศึกษา'
        icon={<CalendarRange />}
        facts={[
          `ปีที่ใช้งาน ${activeAcademicYear}`,
          'การเช็คชื่อ กิจกรรม เยี่ยมบ้าน และคะแนนแยกเก็บตามปี ส่วนรายชื่อและห้องเรียนใช้ร่วมกันทุกปี',
        ]}
        actions={
          <>
            <Can permission='calendar.read'>
              <Button
                id='open-academic-calendar'
                component={Link}
                href='/apps/calendar'
                variant='outlined'
                color='inherit'
                size='small'
                startIcon={<FcCalendar />}
              >
                ปฏิทินการศึกษา
              </Button>
            </Can>
            <ListAddButton
              id='add-academic-year'
              permission='academicYears.create'
              onClick={() => setDialog({ type: 'create' })}
            >
              เพิ่มปีการศึกษา
            </ListAddButton>
          </>
        }
      />
      <AppDataGrid
        aria-label='ปีการศึกษาทั้งหมด'
        rows={years}
        columns={
          getAcademicYearColumns({
            viewedYear: scope.academicYear,
            isHistorical: scope.isHistorical,
            onView: (year) => scope.selectYear(year.status === 'active' ? null : year.academicYear),
            onEditTerms: (year) =>
              setDialog({ type: 'edit', settings: year.calendar ?? createEmptyCalendarSettings(year.academicYear) }),
            onActivate: (year) => setDialog({ type: 'activate', year }),
          }) as GridColDef[]
        }
        getRowId={(row) => row.academicYear}
        hideFooterSelectedRowCount
        initialState={{ pagination: { paginationModel: { page: 0, pageSize: 10 } } }}
        card={{ title: 'academicYear', subtitle: ['calendar'], trailing: 'status' }}
      />
      <AcademicYearDialogs editor={editor} activeAcademicYear={activeAcademicYear} suggestedYear={suggestedYear} />
    </Stack>
  );
};

export default AcademicYearPage;
