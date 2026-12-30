'use client';

// ** Component Import
import FlagpoleDailyReportPage from '@/views/apps/reports/activity-check-in/daily/ActivityCheckInDailyReportPage';

// ** ACL Import
import AclGuard from '@/@core/components/auth/AclGuard';

export default function CheckInDailyReport() {
  return (
    <AclGuard
      aclAbilities={{
        action: 'read',
        subject: 'report-check-in-daily-page',
      }}
      guestGuard={false}
    >
      <FlagpoleDailyReportPage />
    </AclGuard>
  );
}
