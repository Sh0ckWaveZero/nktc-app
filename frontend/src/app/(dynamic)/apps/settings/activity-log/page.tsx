'use client';

import AclGuard from '@/@core/components/auth/AclGuard';
import HistoryPage from '@/views/pages/history/HistoryPage';

export default function ActivityLogPage() {
  return (
    <AclGuard aclAbilities={{ action: 'read', subject: 'system-history-page' }} guestGuard={false}>
      <HistoryPage isSystemWide />
    </AclGuard>
  );
}
