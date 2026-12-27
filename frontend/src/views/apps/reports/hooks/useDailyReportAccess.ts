import { useContext } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';

import { isEmpty } from '@/@core/utils/utils';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import { useEffectOnce } from '@/hooks/userCommon';
import AbilityContext from '@/layouts/components/acl/AbilityContext';

/** Sends away visitors who may not read the report, and teachers without an advisory classroom. */
export const useDailyReportAccess = (subject: string): boolean => {
  const auth = useAuth();
  const { isAdmin } = useRole();
  const ability = useContext(AbilityContext);
  const router = useRouter();
  const canRead = Boolean(ability?.can('read', subject)) && !isAdmin;

  useEffectOnce(() => {
    if (!canRead) {
      router.push('/401');
      return;
    }

    if (isEmpty(auth?.user?.teacherOnClassroom)) {
      toast.error('ไม่พบข้อมูลที่ปรีกษาประจำชั้น');
      router.push('/pages/account-settings');
    }
  });

  return canRead;
};
