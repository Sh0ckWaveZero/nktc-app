// ** React Imports
import { useEffect } from 'react';
import axios, { AxiosError, CanceledError, InternalAxiosRequestConfig } from 'axios';
import { useRouter } from 'next/navigation';
import Swal from 'sweetalert2';
import { apiConfig } from '@/configs/api';
import { useAuth } from '../../hooks/useAuth';
import { authConfig } from '@/configs/auth';
import { clearClientSession } from '@/configs/session';
import { useAcademicYearStore } from '@/store/academic-year';
import { ensureTrailingSlash } from './ensure-trailing-slash';

const httpClient = axios.create({
  baseURL: apiConfig.basePath,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json; charset=UTF-8',
  },
});

// The Next.js proxy keeps the tokens in HttpOnly cookies and rotates them on refresh.
// Requests that fail together share one refresh call.
let pendingRefresh: Promise<void> | null = null;

const refreshSession = (): Promise<void> => {
  pendingRefresh ??= httpClient
    .post(authConfig.refreshEndpoint as string)
    .then(() => undefined)
    .finally(() => {
      pendingRefresh = null;
    });

  return pendingRefresh;
};

// Records belong to one academic year, so the backend needs the year that is on screen
httpClient.interceptors.request.use((config) => {
  if (config.url) {
    config.url = ensureTrailingSlash(config.url);
  }
  const { academicYear, version } = useAcademicYearStore.getState();
  if (academicYear !== null && !config.url?.includes('/academic-years')) {
    config.headers.set('X-Academic-Year', String(academicYear));
    config.headers.set('X-Academic-Year-Version', String(version));
  }
  return config;
});

const clearAuthAndRedirect = () => {
  if (typeof window !== 'undefined') {
    clearClientSession();
    // Reloading the login page would loop while the refresh endpoint is failing.
    if (!window.location.pathname.startsWith('/login')) {
      window.location.href = '/login';
    }
  }
};

/**
 * Catch the Unauthorized Request
 */
const AxiosInterceptor = ({ children }: { children: React.ReactNode }) => {
  const { logout, user, setUser } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const interceptor = httpClient.interceptors.response.use(
      (response) => {
        const scope = useAcademicYearStore.getState();
        const responseVersion = Number(response.headers['x-academic-year-version']);
        if (
          scope.version !== null &&
          responseVersion > scope.version &&
          !response.config.url?.includes('/academic-years/context')
        ) {
          window.dispatchEvent(new Event('academic-year-changed'));
        }
        const requestedYear = response.config.headers.get('X-Academic-Year');
        if (requestedYear && String(scope.selectedAcademicYear ?? scope.activeAcademicYear) !== String(requestedYear)) {
          throw new CanceledError('Academic year changed');
        }
        // Extract data from wrapped response: { success, statusCode, message, data, meta }
        if (
          response.data &&
          typeof response.data === 'object' &&
          'data' in response.data &&
          'success' in response.data
        ) {
          response.data = response.data.data;
        }
        return response;
      },
      async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        if (error?.response?.status === 401) {
          const requestUrl = originalRequest?.url || '';
          const fullUrl = originalRequest?.baseURL ? `${originalRequest.baseURL}${requestUrl}` : requestUrl;

          const loginEndpoint = authConfig.loginEndpoint || '';
          const isLoginEndpoint =
            fullUrl.includes('/auth/login') ||
            requestUrl.includes('/auth/login') ||
            (loginEndpoint && (fullUrl.includes(loginEndpoint) || requestUrl.includes(loginEndpoint)));

          const authFlowEndpoints = [authConfig.prepareBetterAuthEndpoint, authConfig.tokenExchangeEndpoint].filter(
            (endpoint): endpoint is string => Boolean(endpoint),
          );
          const isAuthFlowEndpoint = authFlowEndpoints.some(
            (endpoint) => fullUrl.includes(endpoint) || requestUrl.includes(endpoint),
          );

          const isRefreshEndpoint = fullUrl.includes('/auth/refresh') || requestUrl.includes('/auth/refresh');

          // Login/MFA exchange failures belong to the current auth flow. Do not
          // refresh a legacy token or redirect while the user is still signing in.
          if (isLoginEndpoint || isAuthFlowEndpoint || isRefreshEndpoint) {
            return Promise.reject(error);
          }

          // If already retried, clear auth and redirect
          if (originalRequest._retry) {
            clearAuthAndRedirect();
            return Promise.reject(error);
          }

          originalRequest._retry = true;

          try {
            await refreshSession();
          } catch (refreshError) {
            clearAuthAndRedirect();
            return Promise.reject(refreshError);
          }

          return httpClient(originalRequest);
        }

        // For other errors (not 401)
        const yearError = error.response?.data as { errorCode?: string; message?: string } | undefined;
        if (error.response?.status === 409 && yearError?.errorCode?.startsWith('ACADEMIC_YEAR_')) {
          await Swal.fire({
            title: 'ตรวจสอบปีการศึกษา',
            text: yearError.message,
            icon: 'info',
            confirmButtonText: 'ตกลง',
          });
          if (yearError.errorCode === 'ACADEMIC_YEAR_CHANGED') window.dispatchEvent(new Event('academic-year-changed'));
        }
        if (error.response?.status === 403 && yearError?.errorCode === 'PASSWORD_CHANGE_REQUIRED') {
          if (user && !user.mustChangePassword) setUser({ ...user, mustChangePassword: true });
          return Promise.reject(error);
        }
        if (error?.response?.status === 403) {
          await Swal.fire({
            title: 'ไม่มีสิทธิ์เข้าถึง',
            text: 'คุณไม่มีสิทธิ์ในการเข้าถึงส่วนนี้',
            icon: 'warning',
            confirmButtonText: 'ตกลง',
          });
        }

        if (error?.response?.status === 429) {
          const retryAfter = (error.response.data as { retryAfter?: number })?.retryAfter;
          await Swal.fire({
            title: 'เกินจำนวนที่กำหนด',
            text: retryAfter ? `กรุณาลองใหม่ใน ${retryAfter} วินาที` : 'กรุณาลองใหม่ภายหลัง',
            icon: 'warning',
            confirmButtonText: 'ตกลง',
          });
        }

        return Promise.reject(error);
      },
    );

    return () => {
      httpClient.interceptors.response.eject(interceptor);
    };
  }, [logout, router, user, setUser]);

  return children;
};

export default httpClient;
export { AxiosInterceptor };
