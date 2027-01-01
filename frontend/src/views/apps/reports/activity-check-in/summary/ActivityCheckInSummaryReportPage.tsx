'use client';

import StudentIdentity from '@/components/student-identity';
import PageSummaryBar from '@/@core/components/page-header/page-summary-bar';
import React, { useContext, useState } from 'react';
import { Typography, Card, Grid } from '@mui/material';
import Box from '@mui/material/Box';
import { GridColDef } from '@mui/x-data-grid';
import { useActivityCheckInStore, useClassroomStore } from '@/store/index';
import { useEffectOnce } from '@/hooks/userCommon';
import NoAdvisorClassroom from '@/components/no-advisor-classroom';
import { isEmpty } from '@/@core/utils/utils';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import { useRouter } from 'next/navigation';
import TableHeaderSummary from '@/views/apps/reports/activity-check-in/TableHeaderSummary';
import { useAuth } from '@/hooks/useAuth';
import { shallow } from 'zustand/shallow';
import ReportLoadError from '@/views/apps/reports/components/ReportLoadError';
import { sortStudentRecordsByStudentId } from '@/utils/student-sort';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';

interface CellType {
  row: any;
}

const ACTIVITY_TYPES = [
  { value: 'CLUB', label: 'กิจกรรมชมรมวิชาชีพ' },
  { value: 'AST', label: 'กิจกรรม อวท.' },
  { value: 'SCOUT', label: 'กิจกรรมลูกเสือ' },
];

const ccyFormat = (num: number) => {
  return `${isNaN(num) || isEmpty(num) ? '0.00' : num.toFixed(2)}`;
};

const columns: GridColDef[] = [
  {
    flex: 0.3,
    minWidth: 240,
    field: 'fullName',
    headerName: 'ชื่อ-นามสกุล',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: ({ row }: CellType) => {
      const { account } = row;
      const fullName = `${account.title}${account?.firstName} ${account?.lastName}`;
      return (
        <StudentIdentity
          studentKey={row.student.id}
          fullName={fullName}
          studentId={row.student.studentId}
          avatar={account}
        />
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

const ActivityCheckInSummaryReportPage = () => {
  const auth = useAuth();
  const ability = useContext(AbilityContext);
  const router = useRouter();
  const hasNoClassroom = isEmpty(auth?.user?.teacherOnClassroom);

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
    if (ability?.can('read', 'summary-check-in-report-activity-page')) {
      if (!hasNoClassroom) loadClassrooms();
    } else {
      router.push('/401');
    }
  });

  const handleActivityTypeChange = async (newActType: string) => {
    setActivityType(newActType);
    if (classroomName?.id) {
      await fetchDailyReport(classroomName.id, newActType);
    }
  };

  const handleClassroomChange = async (name: string) => {
    const classroomName: any = classrooms.find((item: any) => item.name === name);
    setLoading(true);
    setClassroomName(classroomName);
    await fetchDailyReport(classroomName.id, activityType);
  };

  if (hasNoClassroom && ability?.can('read', 'summary-check-in-report-activity-page')) {
    return (
      <>
        <PageSummaryBar screenReaderTitle='รายงานสรุปการเช็คชื่อกิจกรรม' />
        <NoAdvisorClassroom />
      </>
    );
  }

  return (
    ability?.can('read', 'summary-check-in-report-activity-page') && (
      <React.Fragment>
        <Grid container spacing={{ xs: 4, md: 6 }}>
          {classroomName?.name ? (
            <Grid size={12}>
              <PageSummaryBar screenReaderTitle='รายงานสรุปการเช็คชื่อกิจกรรม' facts={[`ชั้น ${classroomName.name}`]} />
            </Grid>
          ) : (
            <PageSummaryBar screenReaderTitle='รายงานสรุปการเช็คชื่อกิจกรรม' />
          )}
          <Grid size={12}>
            <Box>
              <TableHeaderSummary
                students={currentStudents}
                classrooms={classrooms}
                onClassroomChange={handleClassroomChange}
                classroomName={classroomName?.name}
                isPrintDisabled={isEmpty(currentStudents)}
                activityType={activityType}
                onActivityTypeChange={handleActivityTypeChange}
                activityTypes={ACTIVITY_TYPES}
              />
              {hasLoadError ? (
                <Card>
                  <ReportLoadError
                    onRetry={() => (classroomName?.id ? fetchDailyReport(classroomName.id) : loadClassrooms())}
                  />
                </Card>
              ) : (
                <AppDataGrid
                  fillHeight
                  columns={columns}
                  rows={currentStudents ?? []}
                  loading={loading}
                  paginationModel={paginationModel}
                  onPaginationModelChange={setPaginationModel}
                  pageSizeOptions={[10, 20, 50, { value: -1, label: 'ทั้งหมด' }]}
                />
              )}
            </Box>
          </Grid>
        </Grid>
      </React.Fragment>
    )
  );
};

export default ActivityCheckInSummaryReportPage;
