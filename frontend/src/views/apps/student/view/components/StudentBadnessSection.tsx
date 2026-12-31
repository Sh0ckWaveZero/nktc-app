'use client';

import { DetailSection } from '@/@core/components/detail-page';
import { AlertOutline, ShieldCheckOutline } from '@/@core/components/icon/lucide';
import type { StudentBadnessRecord } from '@/types/apps/studentTypes';
import TimelineBadness from '../TimelineBadness';
import type { TimelineUser } from '../types';
import { formatBehaviorSummary, sumScores } from '../utils/studentViewFormat';
import { BehaviorEmptyState, BehaviorErrorState, BehaviorListSkeleton } from './BehaviorSectionState';

interface StudentBadnessSectionProps {
  records: StudentBadnessRecord[];
  isLoading: boolean;
  isError: boolean;
  user: TimelineUser | null;
  onDeleted: (id: string) => void;
}

/** ส่วนบันทึกความประพฤติของนักเรียน */
const StudentBadnessSection = ({ records, isLoading, isError, user, onDeleted }: StudentBadnessSectionProps) => {
  const totalScore = sumScores(records, (record) => record.badnessScore);
  const summary = !isLoading && !isError ? formatBehaviorSummary(records.length, totalScore, '-') : undefined;

  let body = <TimelineBadness info={records} user={user} onDeleted={onDeleted} embedded />;
  if (isLoading) {
    body = <BehaviorListSkeleton ariaLabel='กำลังโหลดบันทึกความประพฤติ' />;
  } else if (isError) {
    body = <BehaviorErrorState message='โหลดบันทึกความประพฤติไม่สำเร็จ' />;
  } else if (records.length === 0) {
    body = (
      <BehaviorEmptyState icon={<ShieldCheckOutline fontSize={22} />} tone='neutral' message='ยังไม่มีบันทึกความประพฤติ' />
    );
  }

  return (
    <DetailSection
      id='student-badness-section'
      icon={<AlertOutline />}
      color='error'
      title='บันทึกความประพฤติ'
      description={summary}
    >
      {body}
    </DetailSection>
  );
};

export default StudentBadnessSection;
