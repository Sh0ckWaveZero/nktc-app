'use client';

import { useState } from 'react';
import { Alert, Box, Stack, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { AnimatePresence, LazyMotion, domMax, m, useReducedMotion } from 'motion/react';

import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

import { useStatusTransition } from '../hooks/useStatusTransition';
import { getFadingCardMotion, getListCardMotion, getSlidingCardMotion } from './card-motion';
import CheckInCompletionSummary from './CheckInCompletionSummary';
import MobilePaginationControls from './MobilePaginationControls';
import RandomStudentButton from './RandomStudentButton';
import StudentCard from './StudentCard';
import StudentFilterToggle, { type StudentFilter } from './StudentFilterToggle';

const STATUS_LABELS: Record<string, string> = {
  present: 'มาเรียน',
  absent: 'ขาดเรียน',
  late: 'มาสาย',
  leave: 'ลา',
  internship: 'ฝึกงาน',
};

interface MobileStudentListProps {
  students: any[];
  pendingStudents: any[];
  paginatedStudents: any[];
  pendingStudentsCount: number;
  filteredStudentsCount: number;
  studentFilter: StudentFilter;
  statusSelections: {
    present: any[];
    absent: any[];
    late: any[];
    leave: any[];
    internship: any[];
  };
  hasSavedCheckIn: boolean;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  onFilterChange: (filter: StudentFilter) => void;
  onStatusChange: (studentId: string, status: string) => void;
  onPageChange: (page: number) => void;
}

const MobileStudentList = ({
  students,
  pendingStudents,
  paginatedStudents,
  pendingStudentsCount,
  filteredStudentsCount,
  studentFilter,
  statusSelections,
  hasSavedCheckIn,
  currentPage,
  totalPages,
  pageSize,
  onFilterChange,
  onStatusChange,
  onPageChange,
}: MobileStudentListProps) => {
  const [randomStudent, setRandomStudent] = useState<any | null>(null);
  const { transition: statusTransition, startTransition } = useStatusTransition();
  const shouldReduceMotion = useReducedMotion();
  const isCheckInComplete = pendingStudentsCount === 0;

  if (students.length === 0) {
    return (
      <Alert severity='info' variant='outlined' sx={{ borderRadius: SHAPE_TOKENS.surface }}>
        ไม่พบนักเรียนในห้องเรียนนี้
      </Alert>
    );
  }

  const handleRandomStudent = () => {
    if (pendingStudents.length === 0 || statusTransition) return;

    const randomIndex = Math.floor(Math.random() * pendingStudents.length);
    setRandomStudent(pendingStudents[randomIndex]);
  };

  const handleFilterChange = (filter: StudentFilter) => {
    if (statusTransition) return;
    setRandomStudent(null);
    onFilterChange(filter);
  };

  const handleStatusChange = (studentId: string, status: string) => {
    const applyStatus = () => {
      if (randomStudent?.id === studentId) setRandomStudent(null);
      onStatusChange(studentId, status);
    };

    if (!status || shouldReduceMotion) {
      applyStatus();
      return;
    }

    startTransition({ studentId, status }, applyStatus);
  };

  const renderStudentCard = (student: any) => (
    <StudentCard
      student={student}
      isPresentCheck={statusSelections.present}
      isAbsentCheck={statusSelections.absent}
      isLateCheck={statusSelections.late}
      isLeaveCheck={statusSelections.leave}
      isInternshipCheck={statusSelections.internship}
      hasSavedCheckIn={hasSavedCheckIn}
      previewStatus={statusTransition?.studentId === student.id ? statusTransition?.status : undefined}
      onCheckboxChange={handleStatusChange}
    />
  );

  return (
    <LazyMotion features={domMax}>
      <>
        {!isCheckInComplete && !hasSavedCheckIn && (
          <RandomStudentButton
            hasRandomStudent={Boolean(randomStudent)}
            disabled={Boolean(statusTransition)}
            onClick={handleRandomStudent}
          />
        )}

        <AnimatePresence initial={false} mode='wait'>
          {randomStudent && (
            <m.div key={randomStudent.id} {...getSlidingCardMotion(shouldReduceMotion)}>
              <Stack role='region' aria-label='นักเรียนที่สุ่มได้' spacing={1} aria-live='polite' sx={{ mb: 2 }}>
                <Typography variant='subtitle2' component='span' color='primary.main' sx={{ fontWeight: 600 }}>
                  นักเรียนที่สุ่มได้
                </Typography>
                {renderStudentCard(randomStudent)}
              </Stack>
            </m.div>
          )}
        </AnimatePresence>

        <StudentFilterToggle
          value={studentFilter}
          pendingCount={pendingStudentsCount}
          totalCount={students.length}
          disabled={Boolean(statusTransition)}
          onChange={handleFilterChange}
        />

        <AnimatePresence initial={false}>
          {isCheckInComplete && (
            <m.div {...getFadingCardMotion(shouldReduceMotion)}>
              <CheckInCompletionSummary
                totalStudents={students.length}
                hasSavedCheckIn={hasSavedCheckIn}
                counts={{
                  present: statusSelections.present.length,
                  absent: statusSelections.absent.length,
                  late: statusSelections.late.length,
                  leave: statusSelections.leave.length,
                  internship: statusSelections.internship.length,
                }}
              />
            </m.div>
          )}
        </AnimatePresence>

        <Box sx={{ display: 'grid', gap: 2 }}>
          <AnimatePresence initial={false} mode='popLayout'>
            {!randomStudent &&
              filteredStudentsCount > 0 &&
              paginatedStudents.map((student, index) => (
                <m.div key={student.id} {...getListCardMotion(shouldReduceMotion, index)}>
                  {renderStudentCard(student)}
                </m.div>
              ))}
          </AnimatePresence>
        </Box>

        {!randomStudent && filteredStudentsCount > 0 && (
          <MobilePaginationControls
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            totalItems={filteredStudentsCount}
            onPageChange={onPageChange}
          />
        )}

        <Box component='span' aria-live='polite' sx={visuallyHidden}>
          {statusTransition ? `เลือกสถานะ ${STATUS_LABELS[statusTransition.status]} แล้ว` : ''}
        </Box>
      </>
    </LazyMotion>
  );
};

export default MobileStudentList;
