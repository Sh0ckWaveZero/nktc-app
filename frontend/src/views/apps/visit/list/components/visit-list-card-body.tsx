import VisitListClassroomNotice from '@/views/apps/visit/list/components/visit-list-classroom-notice';
import VisitListRoleNotice from '@/views/apps/visit/list/components/visit-list-role-notice';
import VisitListTable, { type VisitListTableProps } from '@/views/apps/visit/list/components/visit-list-table';

export interface VisitListCardBodyProps extends VisitListTableProps {
  isTeacher: boolean;
  hasAdvisorClassrooms: boolean;
}

/** เนื้อหาในการ์ดของหน้ารายการเยี่ยมบ้าน เลือกตามบทบาทและห้องที่ปรึกษา (card body switch) */
const VisitListCardBody = ({ isTeacher, hasAdvisorClassrooms, ...tableProps }: VisitListCardBodyProps) => {
  if (!isTeacher) return <VisitListRoleNotice />;
  if (!hasAdvisorClassrooms) return <VisitListClassroomNotice />;
  return <VisitListTable {...tableProps} />;
};

export default VisitListCardBody;
