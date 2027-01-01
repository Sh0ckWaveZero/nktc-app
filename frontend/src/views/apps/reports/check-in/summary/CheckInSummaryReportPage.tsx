'use client';

import PageSummaryBar from '@/@core/components/page-header/page-summary-bar';
import React, { useContext, useState } from 'react';
import { Card, Grid } from '@mui/material';
import Box from '@mui/material/Box';
import { useReportCheckInStore, useClassroomStore } from '@/store/index';
import { useEffectOnce } from '@/hooks/userCommon';
import NoAdvisorClassroom from '@/components/no-advisor-classroom';
import { isEmpty } from '@/@core/utils/utils';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import { useRouter } from 'next/navigation';
import TableHeaderSummary from '@/views/apps/reports/check-in/TableHeaderSummary';
import { useAuth } from '@/hooks/useAuth';
import { shallow } from 'zustand/shallow';
import ReportLoadError from '@/views/apps/reports/components/ReportLoadError';
import { sortStudentRecordsByStudentId } from '@/utils/student-sort';
import { CHECK_IN_SUMMARY_COLUMNS } from './CheckInSummaryColumns';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';

const CheckInSummaryReportPage = () => {
  // ** Hooks
  const auth = useAuth();
  const ability = useContext(AbilityContext);
  const router = useRouter();
  const hasNoClassroom = isEmpty(auth?.user?.teacherOnClassroom);

  // ** Store Vars
  const { fetchTeachClassroom }: any = useClassroomStore(
    (state) => ({
      fetchTeachClassroom: state.fetchTeachClassroom,
    }),
    shallow,
  );
  const { findSummaryReport }: any = useReportCheckInStore(
    (state) => ({
      findSummaryReport: state.findSummaryReport,
    }),
    shallow,
  );

  // ** Local State
  const [currentStudents, setCurrentStudents] = useState<any>([]);
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [classroomName, setClassroomName] = useState<any>(null);
  const [classrooms, setClassrooms] = useState<any>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [hasLoadError, setHasLoadError] = useState(false);

  const fetchDailyReport = async (classroom: any = '') => {
    setLoading(true);
    setHasLoadError(false);
    try {
      const data = await findSummaryReport({
        teacherId: auth?.user?.teacher?.id,
        classroomId: classroom ? classroom : classroomName.id,
      });
      const students = sortStudentRecordsByStudentId(data);
      setCurrentStudents(students);
      setPageSize(students.length > 0 ? students.length : 10);
      setCurrentPage(0);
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

  // ดึงข้อมูลห้องเรียนของครู
  useEffectOnce(() => {
    // check permission
    if (ability?.can('read', 'report-check-in-summary-page')) {
      if (!hasNoClassroom) loadClassrooms();
    } else {
      router.push('/401');
    }
  });

  const handleClassroomChange = async (name: string) => {
    const classroomName: any = classrooms.find((item: any) => item.name === name);
    setLoading(true);
    setClassroomName(classroomName);
    setCurrentPage(0); // Reset to first page when changing classroom
    await fetchDailyReport(classroomName.id);
  };

  if (hasNoClassroom && ability?.can('read', 'report-check-in-summary-page')) {
    return (
      <>
        <PageSummaryBar screenReaderTitle='รายงานสรุปการเช็คชื่อกิจกรรมหน้าเสาธง' />
        <NoAdvisorClassroom />
      </>
    );
  }

  return (
    ability?.can('read', 'report-check-in-summary-page') && (
      <React.Fragment>
        <Grid container spacing={{ xs: 4, md: 6 }}>
          {classroomName?.name ? (
            <Grid size={12}>
              <PageSummaryBar
                screenReaderTitle='รายงานสรุปการเช็คชื่อกิจกรรมหน้าเสาธง'
                facts={[`ชั้น ${classroomName.name}`]}
              />
            </Grid>
          ) : (
            <PageSummaryBar screenReaderTitle='รายงานสรุปการเช็คชื่อกิจกรรมหน้าเสาธง' />
          )}
          <Grid size={12}>
            <Box>
              <TableHeaderSummary
                students={currentStudents}
                classrooms={classrooms}
                onClassroomChange={handleClassroomChange}
                classroomName={classroomName?.name}
                isPrintDisabled={isEmpty(currentStudents)}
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
                  columns={CHECK_IN_SUMMARY_COLUMNS}
                  rows={currentStudents ?? []}
                  loading={loading}
                  paginationModel={{ page: currentPage, pageSize: pageSize }}
                  onPaginationModelChange={(model) => {
                    setCurrentPage(model.page);
                    setPageSize(model.pageSize);
                  }}
                  initialState={{
                    pagination: {
                      paginationModel: { page: currentPage, pageSize: pageSize },
                    },
                  }}
                  pageSizeOptions={[pageSize]}
                />
              )}
            </Box>
          </Grid>
        </Grid>
      </React.Fragment>
    )
  );
};

export default CheckInSummaryReportPage;
