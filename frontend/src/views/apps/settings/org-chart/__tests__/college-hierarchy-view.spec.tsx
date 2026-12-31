import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { Settings } from '@/@core/context/settingsContext';
import ThemeComponent from '@/@core/theme/ThemeComponent';
import { DEFAULT_FONT_SCALE } from '@/@core/utils/font-scale';
import CollegeHierarchyView from '../college-hierarchy-view';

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

const renderWithTheme = (ui: ReactNode) =>
  render(ui, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ThemeComponent settings={settings}>{children}</ThemeComponent>
    ),
  });

describe('CollegeHierarchyView', () => {
  it('shows loading skeleton when org chart is loading', () => {
    renderWithTheme(<CollegeHierarchyView isLoading />);
    expect(screen.getByRole('status', { name: 'กำลังโหลดผังโครงสร้างวิทยาลัย' })).toBeInTheDocument();
  });

  it('renders director slot, deputies, department head, and education level breakdown', () => {
    renderWithTheme(
      <CollegeHierarchyView
        isLoading={false}
        orgChart={{
          executives: [
            {
              userId: 'u1',
              teacherId: 't1',
              username: 'dep1',
              name: 'นางสุภาพร ศรีสุระ',
              avatar: null,
              jobTitle: 'รองผู้อำนวยการ',
              role: 'Teacher',
              departmentName: null,
            },
            {
              userId: 'u2',
              teacherId: 't2',
              username: 'dep2',
              name: 'นางสุรีรัตน์ จันรันมา',
              avatar: null,
              jobTitle: 'รองผู้อำนวยการ',
              role: 'Teacher',
              departmentName: null,
            },
          ],
          departments: [
            {
              id: 'd1',
              departmentId: 'D01',
              name: 'เทคโนโลยีสารสนเทศ',
              icon: null,
              status: 'active',
              headTeacher: {
                teacherId: 't1',
                userId: 'u3',
                username: 'head',
                name: 'ครูหัวหน้า แผนก',
                avatar: null,
                jobTitle: 'ข้าราชการ',
              },
              teacherCount: 6,
              classroomCount: 6,
              studentCount: 87,
              programCount: 2,
              levels: [
                { levelName: 'ปวช.', classroomCount: 4, studentCount: 60 },
                { levelName: 'ปวส.', classroomCount: 2, studentCount: 27 },
              ],
            },
          ],
        }}
      />,
    );

    expect(screen.getByText('ผู้อำนวยการวิทยาลัย')).toBeInTheDocument();
    expect(screen.getByText('ยังไม่ระบุบัญชีในระบบ')).toBeInTheDocument();
    expect(screen.getByText('นางสุภาพร ศรีสุระ')).toBeInTheDocument();
    expect(screen.getByText('นางสุรีรัตน์ จันรันมา')).toBeInTheDocument();
    expect(screen.getByText('เทคโนโลยีสารสนเทศ')).toBeInTheDocument();
    expect(screen.getByText('หัวหน้าแผนก: ครูหัวหน้า แผนก')).toBeInTheDocument();
    expect(screen.getByText('ปวช.')).toBeInTheDocument();
    expect(screen.getByText('4 ห้อง นักเรียน 60 คน')).toBeInTheDocument();
    expect(screen.getByText('ปวส.')).toBeInTheDocument();
    expect(screen.getByText('2 ห้อง นักเรียน 27 คน')).toBeInTheDocument();
  });

  it('renders assigned director card when present', () => {
    renderWithTheme(
      <CollegeHierarchyView
        isLoading={false}
        orgChart={{
          executives: [
            {
              userId: 'u0',
              teacherId: 't0',
              username: 'dir',
              name: 'นายอำนวย การดี',
              avatar: null,
              jobTitle: 'ผู้อำนวยการ',
              role: 'Executive',
              departmentName: null,
            },
          ],
          departments: [],
        }}
      />,
    );

    expect(screen.getByText('นายอำนวย การดี')).toBeInTheDocument();
    expect(screen.queryByText('ยังไม่ระบุบัญชีในระบบ')).not.toBeInTheDocument();
  });
});
