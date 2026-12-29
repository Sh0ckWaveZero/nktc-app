import { useSearchParams } from 'next/navigation';

import { studentReturnPath } from '@/utils/student-profile-navigation';

/** Where the back button of a student's page goes. */
export const useStudentReturnPath = (): string => {
  const params = useSearchParams();

  // studentReturnPath only lets through /home and /apps paths of this site, and the value only fills a back link.
  // react-doctor-disable-next-line react-doctor/url-prefilled-privileged-action
  return studentReturnPath(params?.get('returnTo'));
};
