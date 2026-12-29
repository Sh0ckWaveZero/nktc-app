'use client';

import { redirect } from 'next/navigation';

// ** Component Import
import HomePage from '@/views/pages/home/HomePage';

// ** ACL Import
import AclGuard from '@/@core/components/auth/AclGuard';

import { useRole } from '@/hooks/useRole';

export default function Home() {
  const { isStudent } = useRole();

  // Every "home" link and the login lead here, but the first page of a student is the overview of their own records
  if (isStudent) {
    redirect('/apps/student/overview');
  }

  return (
    <AclGuard
      aclAbilities={{
        action: 'read',
        subject: 'home-page',
      }}
      guestGuard={false}
    >
      <HomePage />
    </AclGuard>
  );
}
