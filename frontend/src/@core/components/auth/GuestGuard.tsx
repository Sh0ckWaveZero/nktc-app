// ** React Imports
import { ReactNode, ReactElement } from 'react';

// ** Next Imports
import { redirect } from 'next/navigation';

// ** Hooks Import
import { useAuth } from '@/hooks/useAuth';

interface GuestGuardProps {
  children: ReactNode;
  fallback: ReactElement | null;
}

const GuestGuard = ({ children, fallback }: GuestGuardProps) => {
  const { user, loading } = useAuth();

  if (loading) {
    return fallback;
  }

  if (user !== null) {
    redirect('/');
  }

  return <>{children}</>;
};

export default GuestGuard;
