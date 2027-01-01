import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ThemeComponent from '@/@core/theme/ThemeComponent';
import type { Settings } from '@/@core/context/settingsContext';
import { DEFAULT_FONT_SCALE } from '@/@core/utils/font-scale';
import useImageQuery from '@/hooks/useImageQuery';
import UserViewLeft from '../UserViewLeft';

vi.mock('@/hooks/useImageQuery', () => ({ default: vi.fn() }));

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

const renderView = (teacherClassroom: unknown[]) =>
  render(
    <UserViewLeft
      user={{
        username: 'student1',
        account: { title: 'นาย', firstName: 'สมชาย', lastName: 'ใจดี', avatar: null },
      }}
      trophyOverview={{ totalTrophy: 1, goodScore: 5, badScore: 2 }}
      teacherClassroom={teacherClassroom}
      isLoading={false}
      image={null}
      fullName='นายสมชาย ใจดี'
      classroomName='1/1'
    />,
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ThemeComponent settings={settings}>{children}</ThemeComponent>
      ),
    },
  );

describe('UserViewLeft', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useImageQuery).mockReturnValue({ isLoading: false, image: null, error: null });
  });

  it('joins advisor names from item.user.account', () => {
    renderView([
      { id: 't1', user: { account: { title: 'นางสาว', firstName: 'สมศรี', lastName: 'ใจดี' } } },
      { id: 't2', user: { account: { title: 'นาย', firstName: 'วิชัย', lastName: 'รักเรียน' } } },
    ]);

    expect(screen.getByText('นางสาวสมศรี ใจดี, นายวิชัย รักเรียน')).toBeInTheDocument();
  });

  it('skips entries without user.account and falls back to item.account', () => {
    renderView([
      { id: 't1', user: { account: { title: 'นางสาว', firstName: 'สมศรี', lastName: 'ใจดี' } } },
      { id: 't2' },
      { id: 't3', account: { title: 'ดร.', firstName: 'มา', lastName: 'สอน' } },
    ]);

    expect(screen.getByText('นางสาวสมศรี ใจดี, ดร.มา สอน')).toBeInTheDocument();
  });

  it('shows a dash when there are no advisors', () => {
    renderView([]);

    expect(screen.getByText('-')).toBeInTheDocument();
  });
});
