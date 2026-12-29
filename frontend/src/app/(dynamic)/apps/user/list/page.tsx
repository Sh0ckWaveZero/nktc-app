'use client';

import AclGuard from '@/@core/components/auth/AclGuard';
import UserListPage from '@/views/apps/user/list/user-list-page';

export default function Page() {
  return (
    <AclGuard aclAbilities={{ action: 'manage', subject: 'user-list-page' }} guestGuard={false}>
      <UserListPage />
    </AclGuard>
  );
}
