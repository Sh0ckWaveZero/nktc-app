'use client';

import Link from 'next/link';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';

import PageHeader from '@/@core/components/page-header';
import { AlertCircle, HandHeart, PencilLine, Trophy } from '@/@core/components/icon/lucide';
import { getInitials } from '@/@core/utils/get-initials';
import type { StudentData, StudentTrophyOverview } from '@/types/apps/studentTypes';
import { getClassroomLabel, getStudentFullName, getStudentStatusInfo } from '../utils/studentViewFormat';

interface StudentViewHeaderProps {
  student: StudentData;
  trophyOverview: StudentTrophyOverview | undefined;
  image: string | null;
  isImageLoading: boolean;
  canEdit: boolean;
}

/** ส่วนหัวของหน้าข้อมูลนักเรียน มีเส้นทาง รูปประจำตัว ชื่อ สถานะ ปุ่มแก้ไข และคะแนนสรุป */
const StudentViewHeader = ({ student, trophyOverview, image, isImageLoading, canEdit }: StudentViewHeaderProps) => {
  const account = student.user.account;
  const fullName = getStudentFullName(student);
  const statusInfo = getStudentStatusInfo(student.status);
  const goodScore = trophyOverview?.goodScore;
  const badScore = trophyOverview?.badScore;

  return (
    <PageHeader
      id='student-view-header'
      breadcrumb={[{ label: 'รายชื่อนักเรียน', href: '/apps/student/list' }, { label: fullName }]}
      avatar={{
        src: image,
        alt: '',
        fallback: isImageLoading
          ? <CircularProgress size={24} />
          : getInitials(`${account.firstName} ${account.lastName}`),
      }}
      title={fullName}
      chip={{ label: statusInfo.label, color: statusInfo.chipColor }}
      facts={[`รหัสนักเรียน ${student.studentId}`, getClassroomLabel(student), student.program?.name]}
      actions={
        canEdit ? (
          <Button
            id='student-edit-button'
            component={Link}
            href={`/apps/student/edit/${student.id}`}
            variant='contained'
            size='small'
            disableElevation
            startIcon={<PencilLine />}
          >
            แก้ไขข้อมูล
          </Button>
        ) : undefined
      }
      stats={[
        {
          label: 'โล่',
          value: trophyOverview ? trophyOverview.totalTrophy : '-',
          icon: <Trophy />,
          color: 'primary',
        },
        {
          label: 'ความดี',
          value: goodScore === undefined ? '-' : goodScore > 0 ? `+${goodScore}` : 0,
          icon: <HandHeart />,
          color: 'success',
        },
        {
          label: 'ความประพฤติ',
          value: badScore === undefined ? '-' : badScore > 0 ? `-${badScore}` : 0,
          icon: <AlertCircle />,
          color: 'error',
        },
      ]}
    />
  );
};

export default StudentViewHeader;
