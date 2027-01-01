import AppListCard from '@/@core/components/list-page/AppListCard';
import NoAdvisorClassroom from '@/components/no-advisor-classroom';
import VisitListRoleNotice from '@/views/apps/visit/list/components/visit-list-role-notice';
import VisitListTable, { type VisitListTableProps } from '@/views/apps/visit/list/components/visit-list-table';

export interface VisitListCardBodyProps extends VisitListTableProps {
  isTeacher: boolean;
  hasAdvisorClassrooms: boolean;
}

/** เนื้อหาของหน้ารายการเยี่ยมบ้าน เลือกตามบทบาทและห้องที่ปรึกษา (card body switch) */
const VisitListCardBody = ({ isTeacher, hasAdvisorClassrooms, ...tableProps }: VisitListCardBodyProps) => {
  if (isTeacher) return hasAdvisorClassrooms ? <VisitListTable {...tableProps} /> : <NoAdvisorClassroom />;

  return (
    <AppListCard id='visit-list-notice-card'>
      <VisitListRoleNotice />
    </AppListCard>
  );
};

export default VisitListCardBody;
