'use client';

import { ReactNode, use, useState, useSyncExternalStore } from 'react';

// ** Emotion Imports
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';

// ** React Query Imports
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

// ** Component Imports
import ThemeComponent from '@/@core/theme/ThemeComponent';
import WindowWrapper from '@/@core/components/window-wrapper';
import PasswordChangeGate from '@/@core/components/auth/password-change-gate';

// ** Contexts
import { AuthProvider, AuthContext } from '@/context/AuthContext';
import { SettingsProvider } from '@/@core/context/SettingsProvider';
import AccountSettingsProvider from '@/@core/context/AccountSettingsProvider';
import { useSettings } from '@/@core/hooks/useSettings';
import { useSystemSettings } from '@/hooks/queries/useSystemSettings';

// ** ACL Imports
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import { buildAbilityFor } from '@/configs/acl';
import { useCurrentPermissions } from '@/hooks/queries/usePermissions';

// ** Axios Interceptor
import { AxiosInterceptor } from '@/@core/utils/http';

// ** Toast
import StyledToastContainer from '@/@core/styles/libs/react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// ** MUI Imports
import { useColorScheme } from '@mui/material/styles';

// ** Perfect Scrollbar Style
import 'react-perfect-scrollbar/dist/css/styles.css';

const emptySubscribe = () => () => {};

const ClientOnlyDevTools = () => {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  if (!isClient) return null;
  return <ReactQueryDevtools initialIsOpen={false} position='bottom' />;
};

interface ProvidersProps {
  children: ReactNode;
}

// ** ACL Provider Component
const ACLProvider = ({ children }: { children: ReactNode }) => {
  const auth = use(AuthContext);
  const permissions = useCurrentPermissions();
  const ability = buildAbilityFor(auth?.user?.role || 'guest', 'all', permissions);

  return <AbilityContext.Provider value={ability}>{children}</AbilityContext.Provider>;
};

// ** Settings Inner Provider Component
const SettingsInnerProvider = ({ children }: { children: ReactNode }) => {
  const { settings } = useSettings();
  const { settings: systemSettings } = useSystemSettings();

  return (
    <ThemeComponent settings={settings} systemFontFamily={systemSettings.branding.fontFamily}>
      <ToastContainerWrapper>
        <WindowWrapper>
          <PasswordChangeGate>{children}</PasswordChangeGate>
        </WindowWrapper>
      </ToastContainerWrapper>
    </ThemeComponent>
  );
};

const UserScopedSettingsProvider = ({ children }: { children: ReactNode }) => {
  const auth = use(AuthContext);
  const userIdentity = auth.user?.id ?? auth.user?.username ?? 'guest';
  const storageKey = `nktc-settings:${encodeURIComponent(userIdentity)}`;
  if (auth.user?.id && !auth.user.mustChangePassword) {
    return (
      <AccountSettingsProvider key={storageKey} storageKey={storageKey} userId={auth.user.id}>
        {children}
      </AccountSettingsProvider>
    );
  }

  return (
    <SettingsProvider key={storageKey} storageKey={storageKey}>
      {children}
    </SettingsProvider>
  );
};

// ** Toast Container Wrapper Component
const ToastContainerWrapper = ({ children }: { children: ReactNode }) => {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const { mode } = useColorScheme();
  const toastTheme = isClient && mode === 'dark' ? 'dark' : 'light';

  return (
    <>
      {children}
      {isClient && (
        <StyledToastContainer
          className='toast-container'
          aria-label='การแจ้งเตือน'
          position='top-right'
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          limit={5}
          toastTheme={toastTheme}
        />
      )}
    </>
  );
};

export default function Providers({ children }: ProvidersProps) {
  // Create QueryClient instance with optimized defaults
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute - data is considered fresh
            gcTime: 5 * 60 * 1000, // 5 minutes - garbage collection time (formerly cacheTime)
            refetchOnWindowFocus: false, // Don't refetch on window focus
            refetchOnReconnect: true, // Refetch on network reconnect
            retry: 1, // Retry failed requests once
          },
          mutations: {
            retry: 1, // Retry failed mutations once
          },
        },
      }),
  );

  return (
    // Nesting another Emotion CacheProvider here makes the server write <style> tags into the body, which breaks hydration.
    <AppRouterCacheProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ACLProvider>
            <AxiosInterceptor>
              <UserScopedSettingsProvider>
                <SettingsInnerProvider>{children}</SettingsInnerProvider>
              </UserScopedSettingsProvider>
            </AxiosInterceptor>
          </ACLProvider>
        </AuthProvider>
        {/* React Query DevTools - only in development */}
        {process.env.NODE_ENV === 'development' && <ClientOnlyDevTools />}
      </QueryClientProvider>
    </AppRouterCacheProvider>
  );
}
