import { useContext } from 'react';

import type { Permission } from '@/configs/permissions';
import AbilityContext from '@/layouts/components/acl/AbilityContext';

/** One permission, several that are all needed, or several of which one is enough. */
export type PermissionRule = Permission | readonly Permission[] | { anyOf: readonly Permission[] };

/** For the `permission` prop of a shared component. Without it the component shows for everyone. */
export interface PermissionProps {
  permission?: PermissionRule;
}

/** Whether the signed-in user's role has a permission, as set on the permissions page. No rule means allowed. */
export const useMay = (rule: PermissionRule | undefined): boolean => {
  const ability = useContext(AbilityContext);
  if (rule === undefined) return true;

  const may = (permission: Permission): boolean => ability?.can('manage', permission) ?? false;
  if (typeof rule === 'string') return may(rule);

  return 'anyOf' in rule ? rule.anyOf.some(may) : rule.every(may);
};
