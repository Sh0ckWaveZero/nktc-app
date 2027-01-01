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

  it('renders director slot, deputies with division, supervised department, and unassigned section', () => {
    renderWithTheme(
      <CollegeHierarchyView
        isLoading={false}
        orgChart={{
          executives: [
            {
              teacherId: 't1',
              name: 'นางสุภาพร ศรีสุระ',
              avatar: null,
              adminPosition: 'deputy_director',
              adminDivision: 'ฝ่ายวิชาการ',
              departmentName: null,
            },
            {
              teacherId: 't2',
              name: 'นางสุรีรัตน์ จันรันมา',
              avatar: null,
              adminPosition: 'deputy_director',
              adminDivision: null,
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
              supervisorTeacherId: 't1',
              headTeacher: {
                teacherId: 't-head',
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
            {
              id: 'd2',
              departmentId: 'D02',
              name: 'การบัญชี',
              icon: null,
              status: 'active',
              supervisorTeacherId: null,
              headTeacher: null,
              teacherCount: 4,
              classroomCount: 4,
              studentCount: 50,
              programCount: 1,
              levels: [],
            },
          ],
        }}
      />,
    );

    expect(screen.getByText('ผู้อำนวยการวิทยาลัย')).toBeInTheDocument();
    expect(screen.getByText('ยังไม่ระบุบัญชีในระบบ')).toBeInTheDocument();
    expect(screen.getByText('นางสุภาพร ศรีสุระ')).toBeInTheDocument();
    expect(screen.getByText('รองผู้อำนวยการ ฝ่ายวิชาการ')).toBeInTheDocument();
    expect(screen.getByText('นางสุรีรัตน์ จันรันมา')).toBeInTheDocument();
    expect(screen.getByText('เทคโนโลยีสารสนเทศ')).toBeInTheDocument();
    expect(screen.getByText('หัวหน้าแผนก: ครูหัวหน้า แผนก')).toBeInTheDocument();
    expect(screen.getByText('แผนกวิชาที่ยังไม่ระบุผู้กำกับ')).toBeInTheDocument();
    expect(screen.getByText('การบัญชี')).toBeInTheDocument();
    expect(screen.getByText('ปวช.')).toBeInTheDocument();
    expect(screen.getByText('4 ห้อง นักเรียน 60 คน')).toBeInTheDocument();
  });

  it('renders assigned director card when present', () => {
    renderWithTheme(
      <CollegeHierarchyView
        isLoading={false}
        orgChart={{
          executives: [
            {
              teacherId: 't0',
              name: 'นายอำนวย การดี',
              avatar: null,
              adminPosition: 'director',
              adminDivision: null,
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
