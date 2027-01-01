'use client';

import { Suspense } from 'react';
import AclGuard from '@/@core/components/auth/AclGuard';
import PermissionsSettingsPage from '@/views/apps/settings/permissions/PermissionsSettingsPage';

export default function PermissionsPage() {
  return (
    <AclGuard aclAbilities={{ action: 'manage', subject: 'settings-permissions-page' }} guestGuard={false}>
      <Suspense>
        <PermissionsSettingsPage />
      </Suspense>
    </AclGuard>
  );
}
