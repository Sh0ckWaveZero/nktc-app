'use client';

import PageHeader from '@/@core/components/page-header';
import Grid from '@mui/material/Grid';
import AppListCard from '@/@core/components/list-page/AppListCard';
import VisitDetailDialog from '@/views/apps/visit/list/VisitDetailDialog';
import VisitFormDialog from '@/views/apps/visit/list/VisitFormDialog';
import VisitListCardBody from '@/views/apps/visit/list/components/visit-list-card-body';
import { useVisitList } from '@/views/apps/visit/list/hooks/use-visit-list';
import { HomeHeart } from '@/@core/components/icon/lucide';

/** หน้ารายการเยี่ยมบ้านนักเรียนของครูที่ปรึกษา (visit list page) */
const VisitListPage = () => {
  const {
    isTeacher,
    hasAdvisorClassrooms,
    summaryItems,
    classroomOptions,
    filteredRows,
    columns,
    isGridLoading,
    selectedClassroomId,
    searchValue,
    visitStatusFilter,
    handleClassroomChange,
    handleSearchChange,
    handleVisitStatusChange,
    detailRow,
    selectedRow,
    recordSession,
    handleCloseDetail,
    handleDetailRecord,
    handleCloseRecord,
  } = useVisitList();

  return (
    <Grid container spacing={{ xs: 4, md: 6 }} id='visit-list-page-container'>
      <Grid size={12}>
        <PageHeader
          id='visit-list-header'
          title='เยี่ยมบ้านนักเรียน'
          icon={<HomeHeart />}
          stats={isTeacher && hasAdvisorClassrooms ? summaryItems : []}
        />
      </Grid>
      <Grid size={12}>
        <AppListCard id='visit-list-card'>
          <VisitListCardBody
            isTeacher={isTeacher}
            hasAdvisorClassrooms={hasAdvisorClassrooms}
            classroomOptions={classroomOptions}
            selectedClassroomId={selectedClassroomId}
            searchValue={searchValue}
            visitStatusFilter={visitStatusFilter}
            filteredRows={filteredRows}
            columns={columns}
            isGridLoading={isGridLoading}
            onClassroomChange={handleClassroomChange}
            onSearchChange={handleSearchChange}
            onVisitStatusChange={handleVisitStatusChange}
          />
        </AppListCard>
      </Grid>

      <VisitDetailDialog
        open={Boolean(detailRow)}
        row={detailRow}
        onClose={handleCloseDetail}
        onRecord={handleDetailRecord}
      />

      <VisitFormDialog key={recordSession} open={Boolean(selectedRow)} row={selectedRow} onClose={handleCloseRecord} />
    </Grid>
  );
};

export default VisitListPage;
