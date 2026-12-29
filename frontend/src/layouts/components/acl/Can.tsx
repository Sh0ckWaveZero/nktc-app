import type { ReactNode } from 'react';

import { useMay, type PermissionRule } from '@/hooks/useMay';

interface CanProps {
  permission: PermissionRule;
  children: ReactNode;
  /** Shown instead when the role lacks the permission. */
  fallback?: ReactNode;
}

/** Shows its children only to roles that have the permission. */
const Can = ({ permission, children, fallback = null }: CanProps) => (useMay(permission) ? children : fallback);

export default Can;
