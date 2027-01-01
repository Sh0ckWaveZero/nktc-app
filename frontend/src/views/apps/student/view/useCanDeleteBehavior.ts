import { useMay } from '@/hooks/useMay';

/** Users delete the records they made, or those of everyone when their role may. */
export const useCanDeleteBehavior = (user: { id?: string } | null, resource: 'goodness' | 'badness') => {
  const mayDelete = useMay(`${resource}.delete`);
  const mayManageAll = useMay(`${resource}.all`);

  return ({ createdBy }: { createdBy?: string | null }): boolean =>
    mayDelete && (mayManageAll || (Boolean(user?.id) && createdBy === user?.id));
};
