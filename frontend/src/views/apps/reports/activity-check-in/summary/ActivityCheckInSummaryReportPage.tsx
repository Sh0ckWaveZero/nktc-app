'use client';

import PageHeader from '@/@core/components/page-header';
import React, { Fragment, useContext, useState } from 'react';
import { Typography, CardHeader, Card, Grid } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useActivityCheckInStore, useClassroomStore } from '@/store/index';
import { useEffectOnce } from '@/hooks/userCommon';
import CustomNoRowsOverlay from '@/@core/components/check-in/CustomNoRowsOverlay';
import { isEmpty } from '@/@core/utils/utils';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import { useRouter } from 'next/navigation';
import TableHeaderSummary from '@/views/apps/reports/activity-check-in/TableHeaderSummary';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import { shallow } from 'zustand/shallow';
import { toast } from 'react-toastify';
import ReportLoadError from '@/views/apps/reports/components/ReportLoadError';
import { sortStudentRecordsByStudentId } from '@/utils/student-sort';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { ChartBar } from '@/@core/components/icon/lucide';

interface CellType {
  row: any;
}

const ACTIVITY_TYPES = [
  { value: 'CLUB', label: 'กิจกรรมชมรมวิชาชีพ' },
  { value: 'AST', label: 'กิจกรรม อวท.' },
  { value: 'SCOUT', label: 'กิจกรรมลูกเสือ' },
];

const ActivityCheckInSummaryReportPage = () => {
  const auth = useAuth();
  const { isAdmin } = useRole();
  const ability = useContext(AbilityContext);
  const router = useRouter();

  const { fetchTeachClassroom }: any = useClassroomStore(
    (state) => ({
      fetchTeachClassroom: state.fetchTeachClassroom,
    }),
    shallow,
  );
  const { findSummaryReport }: any = useActivityCheckInStore(
    (state) => ({
      findSummaryReport: state.findSummaryReport,
    }),
    shallow,
  );

  const [currentStudents, setCurrentStudents] = useState<any>([]);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
  const [classroomName, setClassroomName] = useState<any>(null);
  const [classrooms, setClassrooms] = useState<any>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [activityType, setActivityType] = useState<string>('CLUB');

  const fetchDailyReport = async (classroom: any = '', actType: string = activityType) => {
    setLoading(true);
    setHasLoadError(false);
    try {
      const data = await findSummaryReport({
        teacherId: auth?.user?.teacher?.id,
        classroomId: classroom ? classroom : classroomName.id,
        activityType: actType,
      });
      const students = sortStudentRecordsByStudentId(data);
      setCurrentStudents(students);
      setPaginationModel({ page: 0, pageSize: students.length > 0 ? students.length : 10 });
    } catch {
      setCurrentStudents([]);
      setHasLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  const loadClassrooms = async () => {
    setLoading(true);
    setHasLoadError(false);
    try {
      // The store answers undefined when the request fails.
      const teacherClassrooms = await fetchTeachClassroom(auth?.user?.teacher?.id as string);
      if (!teacherClassrooms) {
        setHasLoadError(true);
        return;
      }

      setClassrooms(teacherClassrooms);
      const [firstClassroom] = teacherClassrooms;
      if (!firstClassroom) return;

      setClassroomName(firstClassroom);
      await fetchDailyReport(firstClassroom.id);
    } finally {
      setLoading(false);
    }
  };

  useEffectOnce(() => {
    if (ability?.can('read', 'summary-check-in-report-activity-page') && !isAdmin) {
      if (isEmpty(auth?.user?.teacherOnClassroom)) {
        toast.error('ไม่พบข้อมูลที่ปรีกษาประจำชั้น');
        router.push('/pages/account-settings');
        return;
      }
      loadClassrooms();
    } else {
      router.push('/401');
    }
  });

  const ccyFormat = (num: number) => {
    return `${isNaN(num) || isEmpty(num) ? '0.00' : num.toFixed(2)}`;
  };

  const columns: GridColDef[] = [
    {
      flex: 0.13,
      minWidth: 130,
      field: 'studentId',
      headerName: 'รหัสนักเรียน',
      editable: false,
      sortable: false,
      hideSortIcons: true,
      align: 'center',
      renderCell: ({ row }: CellType) => {
        const { student } = row;
        return (
          <Typography
            noWrap
            variant='subtitle2'
            component='span'
            sx={{ fontWeight: 400, color: 'text.primary', textDecoration: 'none' }}
          >
            {student.studentId}
          </Typography>
        );
      },
    },
    {
      flex: 0.15,
      minWidth: 200,
      field: 'fullName',
      headerName: 'ชื่อ-นามสกุล',
      editable: false,
      sortable: false,
      hideSortIcons: true,
      renderCell: ({ row }: CellType) => {
        const { account } = row;
        const fullName = `${account.title}${account?.firstName} ${account?.lastName}`;
        return (
          <Typography
            noWrap
            variant='subtitle2'
            component='span'
            sx={{ fontWeight: 400, color: 'text.primary', textDecoration: 'none' }}
          >
            {fullName}
          </Typography>
        );
      },
    },
    {
      flex: 0.1,
      minWidth: 60,
      field: 'present',
      headerName: 'เข้าร่วม',
      editable: false,
      sortable: false,
      hideSortIcons: true,
      align: 'center',
      renderCell: ({ row }: CellType) => {
        const { present } = row;
        return (
          <Typography
            noWrap
            variant='subtitle2'
            component='span'
            sx={{ fontWeight: 400, color: 'success.text', textDecoration: 'none' }}
          >
            {present}
          </Typography>
        );
      },
    },
    {
      flex: 0.13,
      minWidth: 70,
      field: 'presentPercent',
      headerName: 'เข้าร่วม(%)',
      editable: false,
      sortable: false,
      hideSortIcons: true,
      align: 'center',
      renderCell: ({ row }: CellType) => {
        const { presentPercent } = row;
        return (
          <Typography
            noWrap
            variant='subtitle2'
            component='span'
            sx={{ fontWeight: 400, color: 'success.text', textDecoration: 'none' }}
          >
            {ccyFormat(presentPercent)}
          </Typography>
        );
      },
    },
    {
      flex: 0.1,
      minWidth: 60,
      field: 'absent',
      headerName: 'ไม่เข้าร่วม',
      editable: false,
      sortable: false,
      hideSortIcons: true,
      align: 'center',
      renderCell: ({ row }: CellType) => {
        const { absent } = row;
        return (
          <Typography
            noWrap
            variant='subtitle2'
            component='span'
            sx={{ fontWeight: 400, color: 'error.text', textDecoration: 'none' }}
          >
            {absent}
          </Typography>
        );
      },
    },
    {
      flex: 0.13,
      minWidth: 70,
      field: 'absentPercent',
      headerName: 'ไม่เข้าร่วม(%)',
      editable: false,
      sortable: false,
      hideSortIcons: true,
      align: 'center',
      renderCell: ({ row }: CellType) => {
        const { absentPercent } = row;
        return (
          <Typography
            noWrap
            variant='subtitle2'
            component='span'
            sx={{ fontWeight: 400, color: 'error.text', textDecoration: 'none' }}
          >
            {ccyFormat(absentPercent)}
          </Typography>
        );
      },
    },
    {
      flex: 0.12,
      minWidth: 80,
      field: 'checkInTotal',
      headerName: 'รวมทั้งหมด',
      editable: false,
      sortable: false,
      hideSortIcons: true,
      align: 'center',
      renderCell: ({ row }: CellType) => {
        const { checkInTotal } = row;
        return (
          <Typography
            noWrap
            variant='subtitle2'
            component='span'
            sx={{ fontWeight: 400, color: 'info.text', textDecoration: 'none' }}
          >
            {checkInTotal}
          </Typography>
        );
      },
    },
  ];

  const handleActivityTypeChange = async (event: any) => {
    const newActType = event.target.value;
    setActivityType(newActType);
    if (classroomName?.id) {
      await fetchDailyReport(classroomName.id, newActType);
    }
  };

  const handleSelectChange = async (event: any) => {
    event.preventDefault();
    const {
      target: { value },
    } = event;
    const classroomName: any = classrooms.filter((item: any) => item.name === value)[0];
    setLoading(true);
    setClassroomName(classroomName);
    await fetchDailyReport(classroomName.id, activityType);
  };

  return (
    ability?.can('read', 'summary-check-in-report-activity-page') &&
    !isAdmin && (
      <React.Fragment>
        <Grid container spacing={{ xs: 4, md: 6 }}>
          <Grid size={12}>
            <PageHeader
              icon={<ChartBar />}
              color='info'
              title='รายงานสรุปการเช็คชื่อกิจกรรม'
              facts={[classroomName?.name && `ชั้น ${classroomName.name}`]}
            />
          </Grid>
          <Grid size={12}>
            <Card>
              <TableHeaderSummary
                students={currentStudents}
                classrooms={classrooms}
                handleChange={handleSelectChange}
                defaultValue={classroomName?.name}
                isDisabled={isEmpty(currentStudents)}
                activityType={activityType}
                onActivityTypeChange={handleActivityTypeChange}
                activityTypes={ACTIVITY_TYPES}
              />
              {hasLoadError ? (
                <ReportLoadError
                  onRetry={() => (classroomName?.id ? fetchDailyReport(classroomName.id) : loadClassrooms())}
                />
              ) : (
                <AppDataGrid
                  columns={columns}
                  rows={currentStudents ?? []}
                  disableColumnMenu
                  loading={loading}
                  rowHeight={isEmpty(currentStudents) ? 100 : 60}
                  paginationModel={paginationModel}
                  onPaginationModelChange={setPaginationModel}
                  pageSizeOptions={[10, 20, 50, { value: -1, label: 'ทั้งหมด' }]}
                  slots={{
                    noRowsOverlay: CustomNoRowsOverlay,
                  }}
                  sx={{ overflowX: 'auto' }}
                />
              )}
            </Card>
          </Grid>
        </Grid>
      </React.Fragment>
    )
  );
};

export default ActivityCheckInSummaryReportPage;
