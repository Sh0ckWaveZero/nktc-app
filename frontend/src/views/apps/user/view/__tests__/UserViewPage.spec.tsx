import { render, screen, within } from '@testing-library/react';
import type { ComponentProps, ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ThemeComponent from '@/@core/theme/ThemeComponent';
import type { Settings } from '@/@core/context/settingsContext';
import { DEFAULT_FONT_SCALE } from '@/@core/utils/font-scale';
import { useUser, useUserSecurityStatus } from '@/hooks/queries';
import useImageQuery from '@/hooks/useImageQuery';
import UserViewPage from '../UserViewPage';

const mockState = vi.hoisted(() => ({
  from: null as string | null,
  returnTo: null as string | null,
  mayReadAccounts: true,
  mayUpdateAccounts: true,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/apps/user/view/u-1',
  useSearchParams: () => {
    const params = new URLSearchParams();
    if (mockState.from) params.set('from', mockState.from);
    if (mockState.returnTo) params.set('returnTo', mockState.returnTo);
    return params;
  },
}));

vi.mock('next/link', () => ({
  default: ({ children, href = '/', onClick, ...rest }: ComponentProps<'a'>) => (
    <a
      href={href}
      {...rest}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
      }}
    >
      {children}
    </a>
  ),
}));

vi.mock('@/hooks/useMay', () => ({
  useMay: (permission: string) => {
    if (permission === 'accounts.read') return mockState.mayReadAccounts;
    if (permission === 'accounts.update') return mockState.mayUpdateAccounts;
    return false;
  },
}));

vi.mock('@/hooks/queries', () => ({
  useUser: vi.fn(),
  useUserSecurityStatus: vi.fn(),
  useResetPasswordForAdmin: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useResetMfaForAdmin: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useResetPasskeyForAdmin: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

vi.mock('@/hooks/useImageQuery', () => ({ default: vi.fn() }));
vi.mock('react-toastify', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const settings: Settings = {
  themeColor: 'primary',
  mode: 'light',
  modePreference: 'light',
  colorPreset: 'blue',
  cornerRadius: 'medium',
  direction: 'ltr',
  appBarBlur: false,
  navCollapsed: false,
  contentWidth: 'boxed',
  verticalNavToggleType: 'accordion',
  fontScale: DEFAULT_FONT_SCALE,
  fontFamily: 'system',
  skin: 'default',
};

const renderPage = (id = 'u-1') =>
  render(<UserViewPage id={id} />, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ThemeComponent settings={settings}>{children}</ThemeComponent>
    ),
  });

const teacherUser = {
  id: 'u-1',
  username: 'teacher01',
  role: 'Teacher',
  status: 'active',
  email: 'teacher01@nktc.ac.th',
  createdAt: '2025-01-15T00:00:00.000Z',
  updatedAt: '2026-06-01T00:00:00.000Z',
  account: {
    id: 'a-1',
    title: 'นาย',
    firstName: 'สมชาย',
    lastName: 'สอนดี',
    phone: '081-234-5678',
    avatar: null,
    idCard: '1-xxxx-xxxxx-xx-1',
  },
  teacher: {
    id: 't-1',
    teacherId: 'T001',
    jobTitle: 'ครูประจำวิชา',
    academicStanding: 'ชำนาญการ',
    department: { id: 'd-1', name: 'ช่างยนต์' },
    classrooms: [{ name: 'ปวช.1/1' }, { classroom: { id: 'c-2', name: 'ปวช.2/1' } }],
  },
};

describe('UserViewPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockState.from = null;
    mockState.returnTo = null;
    mockState.mayReadAccounts = true;
    mockState.mayUpdateAccounts = true;
    vi.mocked(useImageQuery).mockReturnValue({ isLoading: false, image: null, error: null });
    vi.mocked(useUser).mockReturnValue({
      data: { data: teacherUser },
      isLoading: false,
      error: null,
    } as ReturnType<typeof useUser>);
    vi.mocked(useUserSecurityStatus).mockReturnValue({
      data: {
        data: { twoFactorEnabled: true, twoFactorCount: 1, passkeyCount: 2, activeSessionCount: 3 },
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useUserSecurityStatus>);
  });

  it('renders teacher header, badges, contact links, classrooms and security tiles', () => {
    mockState.from = 'users';
    renderPage('u-1');

    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent('นายสมชาย สอนดี');
    expect(screen.getByRole('link', { name: 'ย้อนกลับ' })).toHaveAttribute('href', '/apps/user/list');
    expect(document.getElementById('user-role-badge')).toHaveTextContent('ครู');
    expect(document.getElementById('user-status-badge')).toHaveTextContent('ใช้งานอยู่');
    expect(screen.getByRole('button', { name: 'คัดลอกชื่อผู้ใช้งาน' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '081-234-5678' })).toHaveAttribute('href', 'tel:0812345678');
    expect(screen.getByRole('link', { name: 'teacher01@nktc.ac.th' })).toHaveAttribute(
      'href',
      'mailto:teacher01@nktc.ac.th',
    );
    expect(screen.getByText('ปวช.1/1')).toBeInTheDocument();
    expect(screen.getByText('ปวช.2/1')).toBeInTheDocument();

    const header = document.getElementById('user-view-header');
    if (!header) throw new Error('missing header');
    expect(within(header).getByText('เปิด')).toBeInTheDocument();
    expect(within(header).getByText('2')).toBeInTheDocument();
    expect(within(header).getByText('3')).toBeInTheDocument();
  });

  it('links to student profile when viewing a student user and defaults back link to teacher list', () => {
    vi.mocked(useUser).mockReturnValue({
      data: {
        data: {
          ...teacherUser,
          role: 'Student',
          teacher: null,
          student: {
            id: 's-1',
            studentId: '66301001',
            classroom: { name: 'ปวช.1/1' },
            department: { name: 'ช่างยนต์' },
          },
        },
      },
      isLoading: false,
      error: null,
    } as ReturnType<typeof useUser>);

    renderPage('u-2');

    expect(screen.getByRole('link', { name: 'ย้อนกลับ' })).toHaveAttribute('href', '/apps/teacher/list');
    expect(screen.getByRole('link', { name: 'ดูข้อมูลนักเรียน' })).toHaveAttribute(
      'href',
      '/apps/student/view/s-1?returnTo=%2Fapps%2Fuser%2Fview%2Fu-1',
    );
    expect(screen.getByText('ข้อมูลนักเรียน')).toBeInTheDocument();
  });

  it('hides security KPI tiles when accounts.read is missing', () => {
    mockState.mayReadAccounts = false;
    renderPage('u-1');

    const header = document.getElementById('user-view-header');
    if (!header) throw new Error('missing header');
    expect(within(header).queryByText('MFA')).not.toBeInTheDocument();
    expect(screen.getByText('ไม่มีสิทธิ์ดูข้อมูลความปลอดภัยของบัญชีนี้')).toBeInTheDocument();
  });

  it('shows skeleton while loading and error card when query fails', () => {
    vi.mocked(useUser).mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
    } as ReturnType<typeof useUser>);
    const { unmount } = renderPage('u-1');
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    unmount();

    vi.mocked(useUser).mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('not found'),
    } as ReturnType<typeof useUser>);
    renderPage('u-1');
    expect(screen.getByText('ไม่พบข้อมูลผู้ใช้งาน')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'ย้อนกลับ' })).toHaveAttribute('href', '/apps/teacher/list');
  });

  it('restores filtered list URL from returnTo and rejects external redirects', () => {
    mockState.returnTo = '/apps/teacher/list?q=nk200&page=1';
    const { unmount } = renderPage('u-1');
    expect(screen.getByRole('link', { name: 'ย้อนกลับ' })).toHaveAttribute(
      'href',
      '/apps/teacher/list?q=nk200&page=1',
    );
    unmount();

    mockState.returnTo = 'https://evil.example/phish';
    renderPage('u-1');
    expect(screen.getByRole('link', { name: 'ย้อนกลับ' })).toHaveAttribute('href', '/apps/teacher/list');
  });
});
