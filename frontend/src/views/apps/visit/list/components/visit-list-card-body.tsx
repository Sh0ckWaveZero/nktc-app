import AppListCard from '@/@core/components/list-page/AppListCard';
import VisitListClassroomNotice from '@/views/apps/visit/list/components/visit-list-classroom-notice';
import VisitListRoleNotice from '@/views/apps/visit/list/components/visit-list-role-notice';
import VisitListTable, { type VisitListTableProps } from '@/views/apps/visit/list/components/visit-list-table';

export interface VisitListCardBodyProps extends VisitListTableProps {
  isTeacher: boolean;
  hasAdvisorClassrooms: boolean;
}

/** เนื้อหาของหน้ารายการเยี่ยมบ้าน เลือกตามบทบาทและห้องที่ปรึกษา (card body switch) */
const VisitListCardBody = ({ isTeacher, hasAdvisorClassrooms, ...tableProps }: VisitListCardBodyProps) => {
  if (isTeacher && hasAdvisorClassrooms) return <VisitListTable {...tableProps} />;

  return (
    <AppListCard id='visit-list-notice-card'>
      {isTeacher ? <VisitListClassroomNotice /> : <VisitListRoleNotice />}
    </AppListCard>
  );
};

export default VisitListCardBody;
