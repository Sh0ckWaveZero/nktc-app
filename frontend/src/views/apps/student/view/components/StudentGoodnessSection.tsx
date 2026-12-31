'use client';

import { DetailSection } from '@/@core/components/detail-page';
import { HeartHandshake } from '@/@core/components/icon/lucide';
import type { StudentGoodnessRecord } from '@/types/apps/studentTypes';
import TimelineGoodness from '../TimelineGoodness';
import type { TimelineUser } from '../types';
import { formatBehaviorSummary, sumScores } from '../utils/studentViewFormat';
import { BehaviorEmptyState, BehaviorErrorState, BehaviorListSkeleton } from './BehaviorSectionState';

interface StudentGoodnessSectionProps {
  records: StudentGoodnessRecord[];
  isLoading: boolean;
  isError: boolean;
  user: TimelineUser | null;
  onDeleted: (id: string) => void;
}

/** ส่วนบันทึกความดีของนักเรียน */
const StudentGoodnessSection = ({ records, isLoading, isError, user, onDeleted }: StudentGoodnessSectionProps) => {
  const totalScore = sumScores(records, (record) => record.goodnessScore);
  const summary = !isLoading && !isError ? formatBehaviorSummary(records.length, totalScore, '+') : undefined;

  let body = <TimelineGoodness info={records} user={user} onDeleted={onDeleted} embedded />;
  if (isLoading) {
    body = <BehaviorListSkeleton ariaLabel='กำลังโหลดบันทึกความดี' />;
  } else if (isError) {
    body = <BehaviorErrorState message='โหลดบันทึกความดีไม่สำเร็จ' />;
  } else if (records.length === 0) {
    body = <BehaviorEmptyState icon={<HeartHandshake fontSize={22} />} tone='success' message='ยังไม่มีบันทึกความดี' />;
  }

  return (
    <DetailSection
      id='student-goodness-section'
      icon={<HeartHandshake />}
      color='success'
      title='บันทึกความดี'
      description={summary}
    >
      {body}
    </DetailSection>
  );
};

export default StudentGoodnessSection;
