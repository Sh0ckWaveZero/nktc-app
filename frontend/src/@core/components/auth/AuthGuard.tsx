// ** React Imports
import { ReactNode, ReactElement } from 'react';

// ** Next Imports
import { redirect, usePathname } from 'next/navigation';

// ** Hooks Import
import { useAuth } from '@/hooks/useAuth';

interface AuthGuardProps {
  children: ReactNode;
  fallback: ReactElement | null;
}

const AuthGuard = ({ children, fallback }: AuthGuardProps) => {
  const { user, loading, isInitialized } = useAuth();
  const pathname = usePathname();

  if (loading || !isInitialized) {
    return fallback;
  }

  if (user === null) {
    redirect(pathname === '/' ? '/login' : `/login?returnUrl=${encodeURIComponent(pathname)}`);
    return null;
  }

  const mustChangePassword = Boolean((user as { mustChangePassword?: boolean } | null)?.mustChangePassword);
  const isPasswordChangeAllowedPath =
    pathname.startsWith('/pages/account-settings') || pathname.startsWith('/privacy');
  if (mustChangePassword && !isPasswordChangeAllowedPath) {
    redirect('/pages/account-settings?tab=security&forcePasswordChange=1');
    return null;
  }

  return <>{children}</>;
};

export default AuthGuard;
