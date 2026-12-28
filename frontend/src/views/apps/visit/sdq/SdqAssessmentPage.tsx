'use client';

import PageHeader from '@/@core/components/page-header';
import { useMemo, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { getAdvisorClassroomIds } from '@/utils/advisor-classrooms';
import { useAuth } from '@/hooks/useAuth';
import { type TeacherVisitStudentRow, useTeacherVisitStudents } from '@/hooks/queries/useVisits';
import SdqHistoryDialog from '@/views/apps/visit/sdq/components/SdqHistoryDialog';
import SdqQuestionnaire from '@/views/apps/visit/sdq/components/SdqQuestionnaire';
import SdqResultPanel from '@/views/apps/visit/sdq/components/SdqResultPanel';
import SdqStudentPicker from '@/views/apps/visit/sdq/components/SdqStudentPicker';
import SdqStudentSummary from '@/views/apps/visit/sdq/components/SdqStudentSummary';
import { useSdqAssessment } from '@/views/apps/visit/sdq/hooks/useSdqAssessment';
import { useSdqStudentFilters } from '@/views/apps/visit/sdq/hooks/useSdqStudentFilters';
import { getSdqRecords } from '@/views/apps/visit/sdq/sdq-records';
import { ClipboardTextOutline } from '@/@core/components/icon/lucide';

const EMPTY_STUDENTS: TeacherVisitStudentRow[] = [];

const SdqAssessmentPage = () => {
  const { user, loading, isInitialized } = useAuth();
  const isTeacher = user?.role?.toLowerCase() === 'teacher';
  const [historyStudent, setHistoryStudent] = useState<TeacherVisitStudentRow | null>(null);

  const advisorClassroomIds = useMemo(() => getAdvisorClassroomIds(user), [user]);
  const {
    data: students = EMPTY_STUDENTS,
    isLoading: isStudentsLoading,
    isFetching: isStudentsFetching,
  } = useTeacherVisitStudents(undefined, {
    enabled: Boolean(isInitialized && !loading && isTeacher),
    advisorClassroomIds,
  });
  const hasAdvisorStudentScope = advisorClassroomIds.length > 0 || students.length > 0;
  const showNoAdvisorScopeAlert = Boolean(
    isInitialized && !loading && isTeacher && !isStudentsLoading && !isStudentsFetching && !hasAdvisorStudentScope,
  );

  const filters = useSdqStudentFilters(students);
  const assessment = useSdqAssessment();
  const { selectedStudent, result } = assessment;

  if (showNoAdvisorScopeAlert) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity='warning' id='sdq-no-classroom-alert'>
          ยังไม่พบห้องที่คุณเป็นครูที่ปรึกษา หรือยังไม่มีรายชื่อนักเรียนในห้องที่ดูแล กรุณาตรวจสอบการตั้งค่าครูที่ปรึกษาและข้อมูลนักเรียนอีกครั้ง
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
      <Box sx={{ mb: { xs: 4, md: 6 } }}>
        <PageHeader
          title='แบบประเมินคัดกรอง SDQ'
          icon={<ClipboardTextOutline />}
          facts={['ฉบับครูประเมินนักเรียน กรมสุขภาพจิต']}
        />
      </Box>

      {selectedStudent ? (
        <>
          <SdqStudentSummary
            student={selectedStudent}
            onShowHistory={() => setHistoryStudent(selectedStudent)}
            onBack={() => assessment.selectStudent(null)}
          />
          {result ? (
            <SdqResultPanel
              result={result}
              isSaving={assessment.isSaving}
              isSaved={assessment.isSaved}
              onReset={assessment.resetAnswers}
              onSave={assessment.saveResult}
            />
          ) : (
            <SdqQuestionnaire
              answers={assessment.answers}
              activeStep={assessment.activeStep}
              onStepChange={assessment.setActiveStep}
              onAnswer={assessment.answerQuestion}
              onCalculate={assessment.calculateResult}
            />
          )}
        </>
      ) : (
        <SdqStudentPicker
          rows={filters.filteredRows}
          loading={loading || isStudentsLoading}
          classroomOptions={filters.classroomOptions}
          selectedClassroomIds={filters.selectedClassroomIds}
          onClassroomChange={filters.setSelectedClassroomIds}
          searchValue={filters.searchValue}
          onSearchChange={filters.setSearchValue}
          onAssess={assessment.selectStudent}
          onShowHistory={setHistoryStudent}
        />
      )}

      <SdqHistoryDialog
        open={Boolean(historyStudent)}
        onClose={() => setHistoryStudent(null)}
        records={getSdqRecords(historyStudent)}
        studentName={historyStudent?.fullName ?? ''}
      />
    </Box>
  );
};

export default SdqAssessmentPage;
