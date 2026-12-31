import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { Settings } from '@/@core/context/settingsContext';
import ThemeComponent from '@/@core/theme/ThemeComponent';
import { DEFAULT_FONT_SCALE } from '@/@core/utils/font-scale';
import { buildAbilityFor } from '@/configs/acl';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import { useRolePermissions } from '@/hooks/queries/usePermissions';
import { useDepartmentOrgChart } from '@/hooks/queries/useDepartments';
import OrgChartPage from '../OrgChartPage';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock('@/hooks/queries/usePermissions', () => ({
  useRolePermissions: vi.fn(),
}));

vi.mock('@/hooks/queries/useDepartments', () => ({
  useDepartmentOrgChart: vi.fn(),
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
      userId: 'u-dep',
      teacherId: 't-dep',
      username: 'deputy',
      name: 'นางสุภาพร ศรีสุระ',
      avatar: null,
      jobTitle: 'รองผู้อำนวยการ',
      role: 'Teacher',
      departmentName: null,
    },
  ],
  departments: [],
};

const renderForRole = (role: 'Admin' | 'Executive' | 'Teacher') => {
  const ability = buildAbilityFor(role, 'all');
  return render(<OrgChartPage />, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <AbilityContext.Provider value={ability}>
        <ThemeComponent settings={settings}>{children}</ThemeComponent>
      </AbilityContext.Provider>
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
    vi.mocked(useRolePermissions).mockReturnValue({
      data: undefined,
      isError: false,
      isFetching: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useRolePermissions>);
  });

  it('shows only the college hierarchy and disables role permissions query for Teacher', () => {
    renderForRole('Teacher');
    expect(useRolePermissions).toHaveBeenCalledWith({ enabled: false });
    expect(screen.getByText('ผังสายบริหารและแผนกวิชา')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'ผังสิทธิ์ตามบทบาท' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'จัดการสิทธิ์' })).not.toBeInTheDocument();
  });

  it('shows only the college hierarchy and disables role permissions query for Executive', () => {
    renderForRole('Executive');
    expect(useRolePermissions).toHaveBeenCalledWith({ enabled: false });
    expect(screen.queryByRole('button', { name: 'ผังสิทธิ์ตามบทบาท' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'จัดการสิทธิ์' })).not.toBeInTheDocument();
  });

  it('enables role permissions query and shows switcher and permissions link for Admin', () => {
    renderForRole('Admin');
    expect(useRolePermissions).toHaveBeenCalledWith({ enabled: true });
    expect(screen.getByText('ผังสิทธิ์ตามบทบาท')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'จัดการสิทธิ์' })).toBeInTheDocument();
  });
});
