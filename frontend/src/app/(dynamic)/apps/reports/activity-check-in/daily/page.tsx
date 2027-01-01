'use client';

// ** Component Import
import ActivityDailyReportPage from '@/views/apps/reports/check-in/daily/CheckInDailyReportPage';

// ** ACL Import
import AclGuard from '@/@core/components/auth/AclGuard';

export default function ActivityCheckInDailyReport() {
  return (
    <AclGuard
      aclAbilities={{
        action: 'read',
        subject: 'daily-check-in-report-activity-page',
      }}
      guestGuard={false}
    >
      <ActivityDailyReportPage />
    </AclGuard>
  );
}
