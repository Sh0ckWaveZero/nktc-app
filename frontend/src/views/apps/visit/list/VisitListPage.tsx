'use client';

import PageHeader from '@/@core/components/page-header';
import Grid from '@mui/material/Grid';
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
    statusCounts,
    visitProgress,
    classroomOptions,
    filteredRows,
    columns,
    isGridLoading,
    selectedClassroomIds,
    searchValue,
    visitStatusFilter,
    handleClassroomChange,
    handleSearchChange,
    handleVisitStatusChange,
    detailRow,
    selectedRow,
    mayRecord,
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
          isLoading={isGridLoading}
          facts={[
            isTeacher && hasAdvisorClassrooms && `บันทึกแล้ว ${visitProgress.recorded} จาก ${visitProgress.total} คน`,
          ]}
        />
      </Grid>
      <Grid size={12}>
        <VisitListCardBody
          isTeacher={isTeacher}
          hasAdvisorClassrooms={hasAdvisorClassrooms}
          classroomOptions={classroomOptions}
          selectedClassroomIds={selectedClassroomIds}
          searchValue={searchValue}
          statusCounts={statusCounts}
          visitStatusFilter={visitStatusFilter}
          filteredRows={filteredRows}
          columns={columns}
          isGridLoading={isGridLoading}
          onClassroomChange={handleClassroomChange}
          onSearchChange={handleSearchChange}
          onVisitStatusChange={handleVisitStatusChange}
        />
      </Grid>

      <VisitDetailDialog
        open={Boolean(detailRow)}
        row={detailRow}
        onClose={handleCloseDetail}
        onRecord={mayRecord(detailRow) ? handleDetailRecord : undefined}
      />

      <VisitFormDialog key={recordSession} open={Boolean(selectedRow)} row={selectedRow} onClose={handleCloseRecord} />
    </Grid>
  );
};

export default VisitListPage;
