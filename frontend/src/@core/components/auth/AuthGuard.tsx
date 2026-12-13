// ** React Imports
import { ReactNode, ReactElement, useEffect, useState } from 'react';

// ** Next Imports
import { useRouter, usePathname } from 'next/navigation';

// ** Hooks Import
import { useAuth } from '@/hooks/useAuth';

interface AuthGuardProps {
  children: ReactNode;
  fallback: ReactElement | null;
}

const AuthGuard = (props: AuthGuardProps) => {
  const { children, fallback } = props;
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    // Check localStorage immediately
    const hasToken = typeof window !== 'undefined' ? window.localStorage.getItem('accessToken') : null;

    // Without an access token, initAuth never calls /me and never sets a user, so the
    // guard would spin forever. Drop any stale userData and send the user to login.
    if (!hasToken) {
      window.localStorage.removeItem('userData');
      if (pathname !== '/') {
        router.replace(`/login?returnUrl=${encodeURIComponent(pathname)}`);
      } else {
        router.replace('/login');
      }
      return;
    }

    // If we have token/userData, wait for auth state to be ready
    if (!auth.loading && auth.isInitialized) {
      if (auth.user !== null) {
        setChecked(true);
      }
      // If auth.user is still null despite having a token, stay on spinner.
      // initAuth handles invalid/expired tokens via window.location.href = '/login'.
      // If we're here, the user state is being committed (e.g., React batching after login).
    }
  }, [pathname, auth.user, auth.loading, auth.isInitialized, router]);

  // Show fallback while checking or loading
  if (!checked || auth.loading || !auth.isInitialized || auth.user === null) {
    return fallback;
  }

  return <>{children}</>;
};

export default AuthGuard;
