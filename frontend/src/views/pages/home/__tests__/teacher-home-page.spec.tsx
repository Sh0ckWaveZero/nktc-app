import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import type { ReactNode } from 'react';
import { beforeEach, expect, it, vi } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import { createAppAbility } from '@/configs/acl';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import TeacherHomePage from '../TeacherHomePage';

const state = vi.hoisted(() => ({ overview: {} as Record<string, unknown> }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { account: { firstName: 'A', lastName: 'B' } } }) }));
vi.mock('@/hooks/useRole', () => ({ useRole: () => ({ isTeacher: true }) }));
vi.mock('@/hooks/useMay', () => ({ useMay: () => true }));
vi.mock('@/layouts/components/acl/Can', () => ({ default: () => null }));
vi.mock('../hooks/useTeacherHomeOverview', () => ({ useTeacherHomeOverview: () => state.overview }));
vi.mock('@/views/apps/reports/check-in/components/attendance-tasks', () => ({
  default: ({ empty }: { empty?: ReactNode }) => <div>{empty}</div>,
}));

const ability = createAppAbility([
  { action: 'read', subject: 'activity-check-in-page' },
  { action: 'read', subject: 'record-goodness-page' },
  { action: 'read', subject: 'report-check-in-daily-page' },
]);
const show = () =>
  render(
    <ThemeProvider theme={appTheme}>
      <AbilityContext.Provider value={ability}>
        <TeacherHomePage />
      </AbilityContext.Provider>
    </ThemeProvider>,
  );

beforeEach(() => {
  state.overview = {
    classroomNames: '',
    hasAdvisorClassroom: false,
    isLoading: false,
    isStudentsError: false,
    studentsToFollowUp: [],
    topGoodnessStudents: [],
    visitProgress: {},
  };
});

it('gives a teacher without a classroom only actions that work', () => {
  show();
  expect(screen.getByText('วันนี้ไม่มีงานเช็กชื่อ')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'บันทึกความดี รายกลุ่ม' })).toHaveAttribute('href', '/apps/record-goodness/group');
  expect(screen.queryByRole('link', { name: 'บันทึกความดี รายบุคคล' })).toBeNull();
  expect(screen.queryByRole('link', { name: 'เสาธง รายวัน' })).toBeNull();
  expect(screen.queryByRole('link', { name: /เช็คชื่อกิจกรรม/ })).toBeNull();
  expect(screen.queryByRole('link', { name: /พฤติกรรมไม่เหมาะสม/ })).toBeNull();
});

it('offers activity check-in to an advisor', () => {
  state.overview.hasAdvisorClassroom = true;
  show();
  expect(screen.getByRole('link', { name: 'เช็คชื่อกิจกรรม เริ่มเช็คชื่อ' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'บันทึกความดี รายบุคคล' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'เสาธง รายวัน' })).toBeInTheDocument();
  expect(screen.queryByText('วันนี้ไม่มีงานเช็กชื่อ')).toBeNull();
});

it('does not claim there is no classroom when loading failed', () => {
  state.overview.isStudentsError = true;
  show();
  expect(screen.getByRole('alert')).toHaveTextContent('โหลดข้อมูลนักเรียนไม่สำเร็จ');
  expect(screen.queryByText('วันนี้ไม่มีงานเช็กชื่อ')).toBeNull();
});
