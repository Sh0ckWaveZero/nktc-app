'use client';

import PageSummaryBar from '@/@core/components/page-header/page-summary-bar';
import { useState } from 'react';
import NoAdvisorClassroom from '@/components/no-advisor-classroom';
import Grid from '@mui/material/Grid';
import DialogAddCard from '@/views/apps/record-badness/DialogAddCard';
import TableHeader from '@/views/apps/record-goodness/TableHeader';
import IndividualRecordTable from '@/views/apps/record-goodness/components/IndividualRecordTable';
import { useIndividualRecordSearch } from '@/views/apps/record-goodness/hooks/useIndividualRecordSearch';
import type { IndividualRecordStudent } from '@/views/apps/record-goodness/types';

const toDialogStudent = (row: IndividualRecordStudent) => ({
  ...row,
  account: row.user?.account,
  username: row.user?.username,
  student: {
    id: row.id,
    classroomId: row.classroomId ?? row.classroom?.id,
    classroom: row.classroom,
  },
});

const RecordBadnessIndividualPage = () => {
  const search = useIndividualRecordSearch();
  const [selectedStudent, setSelectedStudent] = useState<IndividualRecordStudent | null>(null);

  if (search.hasNoClassroom) {
    return (
      <>
        <PageSummaryBar screenReaderTitle='บันทึกพฤติกรรมที่ไม่เหมาะสม' />
        <NoAdvisorClassroom />
      </>
    );
  }

  return (
    <>
      <PageSummaryBar screenReaderTitle='บันทึกพฤติกรรมที่ไม่เหมาะสม' />
      <Grid container spacing={{ xs: 4, md: 6 }}>
        <Grid size={12}>
          <TableHeader
            fullName={search.fullName}
            studentId={search.studentId}
            onFullNameChange={search.setFullName}
            onStudentIdChange={search.setStudentId}
            onSearch={search.handleSearch}
            onClear={search.handleClear}
          />
          <IndividualRecordTable
            idPrefix='record-badness-individual'
            recordKey='badnessIndividual'
            latestLabel='บันทึกพฤติกรรมที่ไม่เหมาะสมล่าสุด'
            actionLabel='บันทึกพฤติกรรม'
            students={search.students}
            loading={search.isLoading}
            paginationModel={{ page: search.currentPage, pageSize: search.pageSize }}
            onPaginationModelChange={search.handlePaginationChange}
            onRecord={setSelectedStudent}
          />
        </Grid>
      </Grid>
      {selectedStudent && (
        <DialogAddCard
          show
          data={toDialogStudent(selectedStudent)}
          handleClose={() => setSelectedStudent(null)}
          user={search.user}
          handleOnSearch={search.handleSearch}
        />
      )}
    </>
  );
};

export default RecordBadnessIndividualPage;
