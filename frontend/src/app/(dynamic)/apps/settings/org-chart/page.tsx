'use client';

import AclGuard from '@/@core/components/auth/AclGuard';
import OrgChartPage from '@/views/apps/settings/org-chart/OrgChartPage';

export default function SettingsOrgChartPage() {
  return (
    <AclGuard aclAbilities={{ action: 'read', subject: 'org-chart-page' }} guestGuard={false}>
      <OrgChartPage />
    </AclGuard>
  );
}
