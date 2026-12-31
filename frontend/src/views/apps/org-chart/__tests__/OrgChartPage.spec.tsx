import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Settings } from '@/@core/context/settingsContext';
import ThemeComponent from '@/@core/theme/ThemeComponent';
import { DEFAULT_FONT_SCALE } from '@/@core/utils/font-scale';
import { buildAbilityFor } from '@/configs/acl';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import { useDepartmentOrgChart } from '@/hooks/queries/useDepartments';
import OrgChartPage from '../OrgChartPage';

vi.mock('@/hooks/queries/useDepartments', () => ({
  useDepartmentOrgChart: vi.fn(),
  useUpdateExecutivePosition: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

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

const mockOrgChart = {
  executives: [
    {
      teacherId: 't-dep',
      name: 'นางสุภาพร ศรีสุระ',
      avatar: null,
      adminPosition: 'deputy_director' as const,
      adminDivision: 'ฝ่ายวิชาการ',
      departmentName: null,
    },
  ],
  departments: [],
};

const renderForRole = (role: 'Admin' | 'Executive' | 'Teacher') => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const ability = buildAbilityFor(role, 'all');
  return render(<OrgChartPage />, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>
        <AbilityContext.Provider value={ability}>
          <ThemeComponent settings={settings}>{children}</ThemeComponent>
        </AbilityContext.Provider>
      </QueryClientProvider>
    ),
  });
};

describe('OrgChartPage role visibility', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useDepartmentOrgChart).mockReturnValue({
      data: mockOrgChart,
      isLoading: false,
      isError: false,
      isFetching: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useDepartmentOrgChart>);
  });

  it('shows read-only college hierarchy without admin actions for Teacher and Executive', () => {
    const { unmount } = renderForRole('Teacher');
    expect(screen.getByText('ผังสายบริหารและแผนกวิชา')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'กำหนดฝ่ายบริหาร' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'จัดการแผนกวิชา' })).not.toBeInTheDocument();
    unmount();

    renderForRole('Executive');
    expect(screen.getByText('ผังสายบริหารและแผนกวิชา')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'กำหนดฝ่ายบริหาร' })).not.toBeInTheDocument();
  });

  it('shows executive management and department link for Admin', () => {
    renderForRole('Admin');
    expect(screen.getByRole('button', { name: 'กำหนดฝ่ายบริหาร' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'จัดการแผนกวิชา' })).toBeInTheDocument();
  });
});
