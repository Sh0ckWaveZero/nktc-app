import { useContext } from 'react';
import { useRouter } from 'next/navigation';

import { useEffectOnce } from '@/hooks/userCommon';
import AbilityContext from '@/layouts/components/acl/AbilityContext';

/** Sends away visitors who may not read the report. */
export const useDailyReportAccess = (subject: string): boolean => {
  const ability = useContext(AbilityContext);
  const router = useRouter();
  const canRead = Boolean(ability?.can('read', subject));

  useEffectOnce(() => {
    if (!canRead) router.push('/401');
  });

  return canRead;
};
