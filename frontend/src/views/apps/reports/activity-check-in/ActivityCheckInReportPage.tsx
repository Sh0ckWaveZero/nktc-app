'use client';

import { useContext } from 'react';
import { redirect } from 'next/navigation';

import { useAuth } from '@/hooks/useAuth';
import AbilityContext from '@/layouts/components/acl/AbilityContext';

import ActivityCheckInEntry from './components/ActivityCheckInEntry';

const ActivityCheckInReportPage = () => {
  const auth = useAuth();
  const ability = useContext(AbilityContext);
  const isAdmin = (auth?.user?.role as string) === 'Admin';

  if (!ability?.can('read', 'activity-check-in-page') || isAdmin) {
    redirect('/401');
  }

  return <ActivityCheckInEntry />;
};

export default ActivityCheckInReportPage;
