'use client';

// ** React Imports
import { ReactNode, useMemo, useState } from 'react';

// ** Next Imports
import { usePathname } from 'next/navigation';

// ** Types
import type { ACLObj } from '@/configs/acl';

// ** Context Imports
import AbilityContext from '@/layouts/components/acl/AbilityContext';

// ** Config Import
import { buildAbilityFor } from '@/configs/acl';

// ** Component Import
import NotAuthorized from '@/views/pages/misc/401';
import BlankLayout from '@/@core/layouts/BlankLayout';
import PageSkeleton from '@/@core/components/skeleton/page-skeleton';

// ** Hooks
import { useAuth } from '@/hooks/useAuth';
import { useCurrentPermissions, useIsLoadingPermissions } from '@/hooks/queries/usePermissions';

interface AclGuardProps {
  children: ReactNode;
  guestGuard: boolean;
  aclAbilities: ACLObj;
}

const AclGuard = (props: AclGuardProps) => {
  // ** Props
  const { aclAbilities, children, guestGuard } = props;

  // Kept after a logout, so the page does not turn into a 401 on its way to the login page
  const [role, setRole] = useState<string | undefined>(undefined);

  // ** Hooks
  const auth = useAuth();
  const pathname = usePathname();
  const permissions = useCurrentPermissions();
  const isLoadingPermissions = useIsLoadingPermissions();
  const ability = useMemo(
    () => (role ? buildAbilityFor(role, aclAbilities.subject, permissions) : undefined),
    [role, aclAbilities.subject, permissions],
  );

  // If guestGuard is true and user is not logged in or its an error page, render the page without checking access
  if (guestGuard || pathname === '/404' || pathname === '/500' || pathname === '/') {
    return <>{children}</>;
  }

  // User is logged in, build ability for the user based on his role
  if (auth.user?.role && auth.user.role !== role) {
    setRole(auth.user.role);
  }

  // A page shown with the role's defaults would call APIs that the role may no longer use
  if (isLoadingPermissions) {
    return <PageSkeleton />;
  }

  // Check the access of current user and render pages
  if (ability && ability.can(aclAbilities.action, aclAbilities.subject)) {
    return <AbilityContext.Provider value={ability}>{children}</AbilityContext.Provider>;
  }

  // Render Not Authorized component if the current user has limited access
  return (
    <BlankLayout>
      <NotAuthorized />
    </BlankLayout>
  );
};

export default AclGuard;
