'use client';

import PageSummaryBar from '@/@core/components/page-header/page-summary-bar';
import { useState } from 'react';
import NoAdvisorClassroom from '@/components/no-advisor-classroom';
import Grid from '@mui/material/Grid';
import DialogAddCard from '@/views/apps/record-goodness/DialogAddCard';
import TableHeader from '@/views/apps/record-goodness/TableHeader';
import IndividualRecordTable from '@/views/apps/record-goodness/components/IndividualRecordTable';
import { useIndividualRecordSearch } from '@/views/apps/record-goodness/hooks/useIndividualRecordSearch';
import type { IndividualRecordStudent } from '@/views/apps/record-goodness/types';

const RecordGoodnessIndividualPage = () => {
  const search = useIndividualRecordSearch();
  const [selectedStudent, setSelectedStudent] = useState<IndividualRecordStudent | null>(null);

  if (search.hasNoClassroom) {
    return (
      <>
        <PageSummaryBar screenReaderTitle='บันทึกความดี' />
        <NoAdvisorClassroom />
      </>
    );
  }

  return (
    <>
      <PageSummaryBar screenReaderTitle='บันทึกความดี' />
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
            idPrefix='record-goodness-individual'
            recordKey='goodnessIndividual'
            latestLabel='บันทึกความดีล่าสุด'
            actionLabel='บันทึกความดี'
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
          data={selectedStudent}
          handleClose={() => setSelectedStudent(null)}
          user={search.user}
          handleOnSearch={search.handleSearch}
        />
      )}
    </>
  );
};

export default RecordGoodnessIndividualPage;
