'use client';

import { useContext } from 'react';
import { redirect } from 'next/navigation';

import AbilityContext from '@/layouts/components/acl/AbilityContext';

import ActivityCheckInEntry from './components/ActivityCheckInEntry';

const ActivityCheckInReportPage = () => {
  const ability = useContext(AbilityContext);

  if (!ability?.can('read', 'activity-check-in-page')) {
    redirect('/401');
  }

  return <ActivityCheckInEntry />;
};

export default ActivityCheckInReportPage;
