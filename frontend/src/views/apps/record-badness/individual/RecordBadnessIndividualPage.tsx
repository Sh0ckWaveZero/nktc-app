'use client';

import PageHeader from '@/@core/components/page-header';
import { useState } from 'react';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import Grid from '@mui/material/Grid';
import DialogAddCard from '@/views/apps/record-badness/DialogAddCard';
import TableHeader from '@/views/apps/record-goodness/TableHeader';
import IndividualRecordTable from '@/views/apps/record-goodness/components/IndividualRecordTable';
import { useIndividualRecordSearch } from '@/views/apps/record-goodness/hooks/useIndividualRecordSearch';
import type { IndividualRecordStudent } from '@/views/apps/record-goodness/types';
import { AlertCircle } from '@/@core/components/icon/lucide';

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

  return (
    <>
      <Grid container spacing={{ xs: 4, md: 6 }}>
        <Grid size={12}>
          <PageHeader icon={<AlertCircle />} color='error' title='บันทึกพฤติกรรมที่ไม่เหมาะสม' />
        </Grid>
        <Grid size={12}>
          <Card>
            <TableHeader
              fullName={search.fullName}
              id={search.studentId}
              onChangeFullName={(event) => search.setFullName(event.target.value)}
              onChangeId={(event) => search.setStudentId(event.target.value)}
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
              page={search.currentPage}
              pageSize={search.pageSize}
              onPageChange={search.setCurrentPage}
              onPageSizeChange={search.handlePageSizeChange}
              onRecord={setSelectedStudent}
            />
          </Card>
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
