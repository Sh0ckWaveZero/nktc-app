import { fireEvent, render, screen, within } from '@testing-library/react';
import type { ComponentProps, ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AppAbility } from '@/configs/acl';
import type { UseQueryResult } from '@tanstack/react-query';
import ThemeComponent from '@/@core/theme/ThemeComponent';
import type { Settings } from '@/@core/context/settingsContext';
import { DEFAULT_FONT_SCALE } from '@/@core/utils/font-scale';
import type { ClassroomTeacher, StudentData, StudentTrophyOverview } from '@/types/apps/studentTypes';
import useImageQuery from '@/hooks/useImageQuery';
import { useStudent, useStudentClassroomTeachers, useStudentTrophyOverview } from '@/hooks/queries/useStudents';
import { useStudentGoodnessRecords } from '@/hooks/queries/useGoodness';
import { useStudentBadnessRecords } from '@/hooks/queries/useBadness';
import { useAuth } from '@/hooks/useAuth';
import useGetPDF from '@/hooks/useGetPDF';
import { buildAbilityFor } from '@/configs/acl';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import StudentViewPage from '../StudentViewPage';

const { deleteGoodness, deleteBadness } = vi.hoisted(() => ({ deleteGoodness: vi.fn(), deleteBadness: vi.fn() }));

// Link ของ Next ทำ client-side routing mock จึงส่งต่อ props ทุกตัวแล้วกัน default ให้เหมือนของจริง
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

vi.mock('@/hooks/queries/useStudents', () => ({
  useStudent: vi.fn(),
  useStudentTrophyOverview: vi.fn(),
  useStudentClassroomTeachers: vi.fn(),
}));
vi.mock('@/hooks/queries/useGoodness', () => ({
  useStudentGoodnessRecords: vi.fn(),
  useDeleteGoodnessRecord: vi.fn(() => ({ mutate: deleteGoodness })),
}));
vi.mock('@/hooks/queries/useBadness', () => ({
  useStudentBadnessRecords: vi.fn(),
  useDeleteBadnessRecord: vi.fn(() => ({ mutate: deleteBadness })),
}));
vi.mock('@/hooks/useImageQuery', () => ({ default: vi.fn() }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: vi.fn() }));
vi.mock('@/hooks/useGetPDF', () => ({ default: vi.fn() }));
vi.mock('@/layouts/components/acl/AbilityContext', async () => {
  const { createContext } = await import('react');
  return { default: createContext(null) };
});

const queryResult = <TData,>(
  data: TData | undefined,
  overrides: { isLoading?: boolean; isError?: boolean } = {},
): UseQueryResult<TData, Error> =>
  ({ data, isLoading: overrides.isLoading ?? false, isError: overrides.isError ?? false }) as UseQueryResult<
    TData,
    Error
  >;

const student: StudentData = {
  id: 's1',
  studentId: '66301001',
  status: 'active',
  userId: 'u1',
  user: {
    id: 'u1',
    email: 's1@example.com',
    username: 'student1',
    role: 'Student',
    account: {
      id: 'a1',
      title: 'นาย',
      firstName: 'สมชาย',
      lastName: 'ใจดี',
      idCard: '1234567890123',
      phone: '0800000000',
      avatar: null,
      birthDate: '2008-05-10',
      addressLine1: '1 ถนนใหญ่',
      subdistrict: 'ต.ในเมือง',
      district: 'อ.เมือง',
      province: 'จ.นครสวรรค์',
      postcode: '60000',
    },
  },
  classroomId: 'c1',
  classroom: {
    id: 'c1',
    classroomId: 'cl1',
    name: '1/1',
    description: null,
    teacherIds: [],
    levelId: 'l1',
    programId: 'p1',
    departmentId: 'd1',
    status: null,
    createdAt: '',
    updatedAt: '',
    updatedBy: null,
    createdBy: null,
    levelClassroomIds: [],
    level: {
      id: 'l1',
      levelId: 'lv1',
      levelName: 'ปวช.1',
      levelFullName: 'ประกาศนียบัตรวิชาชีพชั้นปีที่ 1',
      createdAt: '',
      updatedAt: '',
      updatedBy: '',
      createdBy: '',
    },
  },
  program: {
    id: 'p1',
    programId: 'pr1',
    name: 'ช่างยนต์',
    description: '',
    levelId: 'l1',
    departmentId: 'd1',
    status: null,
    createdAt: '',
    updatedAt: '',
    updatedBy: '',
    createdBy: '',
  },
  department: {
    id: 'd1',
    departmentId: 'de1',
    name: 'ช่างยนต์',
    description: null,
    status: null,
    createdAt: '',
    updatedAt: '',
    updatedBy: null,
    createdBy: null,
  },
  level: {
    id: 'l1',
    levelId: 'lv1',
    levelName: 'ปวช.1',
    levelFullName: 'ประกาศนียบัตรวิชาชีพชั้นปีที่ 1',
    createdAt: '',
    updatedAt: '',
    updatedBy: '',
    createdBy: '',
  },
};

const advisor: ClassroomTeacher = {
  id: 't1',
  user: { account: { title: 'นางสาว', firstName: 'สมศรี', lastName: 'ใจดี' } },
};

const trophyOverview = { goodScore: 15, badScore: 5, totalTrophy: 2, netScore: 10 };

const goodnessRecords = Array.from({ length: 4 }, (_, index) => ({
  id: `goodness-${index + 1}`,
  goodnessDetail: `ความดีที่ ${index + 1}`,
  goodnessScore: 5,
  goodDate: '2026-01-10T09:00:00.000Z',
  image: null,
}));

const badnessRecords = [
  { id: 'badness-1', badnessDetail: 'มาสาย', badnessScore: 5, badDate: '2026-01-11T09:00:00.000Z', image: null },
];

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

const renderPage = (canEdit = true, ability = { can: vi.fn(() => canEdit) } as unknown as AppAbility) => {
  return render(<StudentViewPage id='s1' />, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ThemeComponent settings={settings}>
        <AbilityContext.Provider value={ability}>{children}</AbilityContext.Provider>
      </ThemeComponent>
    ),
  });
};

const expectFollows = (first: Element, second: Element) => {
  expect(first.compareDocumentPosition(second) & globalThis.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
};

describe('StudentViewPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useStudent).mockReturnValue(queryResult(student));
    vi.mocked(useStudentTrophyOverview).mockReturnValue(queryResult(trophyOverview));
    vi.mocked(useStudentClassroomTeachers).mockReturnValue(queryResult([advisor]));
    vi.mocked(useStudentGoodnessRecords).mockReturnValue(queryResult({ data: goodnessRecords }));
    vi.mocked(useStudentBadnessRecords).mockReturnValue(queryResult({ data: badnessRecords }));
    vi.mocked(useImageQuery).mockReturnValue({ isLoading: false, image: null, error: null });
    vi.mocked(useGetPDF).mockReturnValue({ PDF: null, isLoading: false, error: null });
    vi.mocked(useAuth).mockReturnValue({ user: { role: 'Admin' } } as unknown as ReturnType<typeof useAuth>);
  });

  it.each([
    [true, 'กำลังศึกษา', 'จบการศึกษา'],
    [false, 'graduated', 'จบการศึกษา'],
    [null, 'จบการศึกษา', 'จบการศึกษา'],
    [false, 'ออกก่อนกำหนด', 'ออกก่อนกำหนด'],
  ] as const)('shows the education status for isGraduation=%s and studentStatus=%s', (isGraduation, studentStatus, label) => {
    vi.mocked(useStudent).mockReturnValue(queryResult({ ...student, status: 'normal', isGraduation, studentStatus }));
    renderPage();
    expect(document.getElementById('student-status-chip')).toHaveTextContent(label);
  });

  it('renders one h1 with the student name, back link, status chip, edit link, ordered regions, nav links and stats', () => {
    renderPage(true);

    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent('นายสมชาย ใจดี');
    expect(screen.getByRole('link', { name: 'ย้อนกลับ' })).toHaveAttribute('href', '/apps/student/list');
    expect(screen.getAllByText('กำลังศึกษา')).toHaveLength(1);
    expect(document.getElementById('student-status-chip')).not.toBeNull();
    expect(screen.getByRole('link', { name: 'แก้ไขข้อมูล' })).toHaveAttribute('href', '/apps/student/edit/s1');

    const personal = screen.getByRole('region', { name: 'ข้อมูลส่วนตัว' });
    const education = screen.getByRole('region', { name: 'ข้อมูลการศึกษา' });
    const goodness = screen.getByRole('region', { name: 'บันทึกความดี' });
    const badness = screen.getByRole('region', { name: 'บันทึกความประพฤติ' });
    const certificate = screen.getByRole('region', { name: /เกียรติบัตรความประพฤติดี/ });
    expectFollows(personal, education);
    expectFollows(education, goodness);
    expectFollows(goodness, badness);
    expectFollows(badness, certificate);

    const nav = screen.getByRole('navigation', { name: 'ส่วนของหน้าข้อมูลนักเรียน' });
    expect(within(nav).getAllByRole('link')).toHaveLength(5);
    expect(within(nav).getByRole('link', { name: 'บันทึกความดี (4)' })).toHaveAttribute(
      'href',
      '#student-goodness-section',
    );
    expect(within(nav).getByRole('link', { name: 'บันทึกความประพฤติ (1)' })).toHaveAttribute(
      'href',
      '#student-badness-section',
    );

    expect(screen.getByText('โล่')).toBeInTheDocument();
    expect(screen.getByText('+15')).toBeInTheDocument();
    expect(screen.getByText('-5')).toBeInTheDocument();
  });

  it('joins advisor names from teacher.user.account and skips entries without a name', () => {
    vi.mocked(useStudentClassroomTeachers).mockReturnValue(
      queryResult([
        advisor,
        { id: 't2', user: { account: { title: 'นาย', firstName: 'วิชัย', lastName: 'รักเรียน' } } },
        { id: 't3' },
      ]),
    );
    renderPage(true);

    expect(screen.getByText('นางสาวสมศรี ใจดี')).toBeInTheDocument();
    expect(screen.getByText('นายวิชัย รักเรียน')).toBeInTheDocument();
  });

  it('shows dashes and record empty states for a student without classroom, program or records', () => {
    vi.mocked(useStudent).mockReturnValue(
      queryResult<StudentData>({ ...student, classroom: null, program: null, department: null, level: null }),
    );
    vi.mocked(useStudentClassroomTeachers).mockReturnValue(queryResult<ClassroomTeacher[]>([]));
    vi.mocked(useStudentTrophyOverview).mockReturnValue(
      queryResult({ goodScore: 0, badScore: 0, totalTrophy: 0, netScore: 0 }),
    );
    vi.mocked(useStudentGoodnessRecords).mockReturnValue(queryResult({ data: [] }));
    vi.mocked(useStudentBadnessRecords).mockReturnValue(queryResult({ data: [] }));
    renderPage(true);

    const education = screen.getByRole('region', { name: 'ข้อมูลการศึกษา' });
    expect(within(education).getAllByText('-')).toHaveLength(5);
    expect(screen.getByText('ยังไม่มีบันทึกความดี')).toBeInTheDocument();
    expect(screen.getByText('ยังไม่มีบันทึกความประพฤติ')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: /เกียรติบัตร/ })).not.toBeInTheDocument();

    const nav = screen.getByRole('navigation', { name: 'ส่วนของหน้าข้อมูลนักเรียน' });
    expect(within(nav).getAllByRole('link')).toHaveLength(4);
  });

  it('hides the edit link when the user cannot edit', () => {
    renderPage(false);

    expect(screen.queryByRole('link', { name: 'แก้ไขข้อมูล' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('shows the not-found state with a back link when the student query fails', () => {
    vi.mocked(useStudent).mockReturnValue(queryResult<StudentData>(undefined, { isError: true }));
    renderPage(true);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('ข้อมูลนักเรียน');
    expect(screen.getByText('ไม่พบข้อมูลนักเรียน')).toBeInTheDocument();
    expect(screen.getByText('ไม่พบข้อมูล')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'กลับไปรายชื่อนักเรียน' })).toHaveAttribute('href', '/apps/student/list');
  });

  it('renders one loading heading with a busy status when the student query is loading', () => {
    vi.mocked(useStudent).mockReturnValue(queryResult<StudentData>(undefined, { isLoading: true }));
    renderPage(true);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: 'กำลังโหลดข้อมูลนักเรียน' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
  });

  it('shows the goodness skeleton while the record query is loading', () => {
    vi.mocked(useStudentGoodnessRecords).mockReturnValue(queryResult({ data: goodnessRecords }, { isLoading: true }));
    renderPage(true);

    const goodness = screen.getByRole('region', { name: 'บันทึกความดี' });
    expect(within(goodness).getByRole('status')).toHaveAttribute('aria-busy', 'true');
    expect(within(goodness).queryByText('ยังไม่มีบันทึกความดี')).not.toBeInTheDocument();
  });

  it('shows the goodness error message when the record query fails', () => {
    vi.mocked(useStudentGoodnessRecords).mockReturnValue(queryResult(undefined, { isError: true }));
    renderPage(true);

    expect(screen.getByText('โหลดบันทึกความดีไม่สำเร็จ')).toBeInTheDocument();
  });

  it('marks the first nav link as current at load', () => {
    renderPage(true);

    const nav = screen.getByRole('navigation', { name: 'ส่วนของหน้าข้อมูลนักเรียน' });
    const links = within(nav).getAllByRole('link');
    expect(links.length).toBeGreaterThan(1);
    expect(links[0]).toHaveAttribute('aria-current', 'true');
    links.slice(1).forEach((link) => expect(link).not.toHaveAttribute('aria-current'));
  });

  it('shows dashes for stats and no certificate while trophyOverview is undefined', () => {
    vi.mocked(useStudentTrophyOverview).mockReturnValue(queryResult<StudentTrophyOverview>(undefined));
    renderPage(true);

    const header = document.getElementById('student-view-header');
    if (!header) {
      throw new Error('ไม่พบส่วนหัวของหน้า');
    }
    expect(within(header).getAllByText('-')).toHaveLength(3);
    expect(screen.queryByRole('region', { name: /เกียรติบัตร/ })).not.toBeInTheDocument();

    const nav = screen.getByRole('navigation', { name: 'ส่วนของหน้าข้อมูลนักเรียน' });
    expect(within(nav).getAllByRole('link')).toHaveLength(4);
  });

  it('hides the certificate section and nav item when scores are at the boundaries', () => {
    vi.mocked(useStudentTrophyOverview).mockReturnValue(
      queryResult({ goodScore: 5, badScore: 5, totalTrophy: 1, netScore: 0 }),
    );
    const { unmount } = renderPage(true);
    expect(screen.queryByRole('region', { name: /เกียรติบัตร/ })).not.toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'ส่วนของหน้าข้อมูลนักเรียน' });
    expect(within(nav).getAllByRole('link')).toHaveLength(4);
    unmount();

    vi.mocked(useStudentTrophyOverview).mockReturnValue(
      queryResult({ goodScore: 5, badScore: 0, totalTrophy: 0, netScore: 5 }),
    );
    renderPage(true);
    expect(screen.queryByRole('region', { name: /เกียรติบัตร/ })).not.toBeInTheDocument();
    const navAfterRemount = screen.getByRole('navigation', { name: 'ส่วนของหน้าข้อมูลนักเรียน' });
    expect(within(navAfterRemount).getAllByRole('link')).toHaveLength(4);
  });

  it('shows delete buttons for Admin and calls the delete handlers with the record ids', () => {
    renderPage(true);

    const goodnessDelete = document.getElementById('goodness-delete-button-goodness-1');
    const badnessDelete = document.getElementById('badness-delete-button-badness-1');
    expect(goodnessDelete).not.toBeNull();
    expect(badnessDelete).not.toBeNull();
    if (!goodnessDelete || !badnessDelete) {
      throw new Error('ไม่พบปุ่มลบบันทึก');
    }
    fireEvent.click(goodnessDelete);
    fireEvent.click(badnessDelete);
    expect(deleteGoodness).toHaveBeenCalledWith('goodness-1');
    expect(deleteBadness).toHaveBeenCalledWith('badness-1');
  });

  it('shows no delete buttons for Teacher', () => {
    vi.mocked(useAuth).mockReturnValue({ user: { role: 'Teacher' } } as unknown as ReturnType<typeof useAuth>);
    renderPage(true, buildAbilityFor('Teacher', 'all'));

    expect(screen.queryByText('ลบบันทึก')).not.toBeInTheDocument();
    expect(document.getElementById('goodness-delete-button-goodness-1')).toBeNull();
    expect(document.getElementById('badness-delete-button-badness-1')).toBeNull();
  });

  it('neither requests nor shows the behavior records that the role may not read', () => {
    const ability = {
      can: vi.fn((_action: string, subject: string) => !['goodness.read', 'badness.read'].includes(subject)),
    } as unknown as AppAbility;
    renderPage(true, ability);

    expect(useStudentGoodnessRecords).toHaveBeenCalledWith(expect.any(String), 0, 30, { enabled: false });
    expect(useStudentBadnessRecords).toHaveBeenCalledWith(expect.any(String), 0, 30, { enabled: false });
    expect(document.getElementById('student-goodness-section')).toBeNull();
    expect(document.getElementById('student-badness-section')).toBeNull();
    expect(document.getElementById('student-personal-section')).not.toBeNull();
  });

  it('shows clickable contact links, behavior summaries, net score bar and copy button', () => {
    renderPage(true);

    expect(screen.getByRole('link', { name: '0800000000' })).toHaveAttribute('href', 'tel:0800000000');
    expect(screen.getByRole('link', { name: 's1@example.com' })).toHaveAttribute('href', 'mailto:s1@example.com');
    expect(screen.getByRole('button', { name: 'คัดลอกรหัสนักเรียน' })).toBeInTheDocument();
    expect(screen.getByText('คะแนนสุทธิ +10')).toBeInTheDocument();
    expect(screen.getByText('4 รายการ คะแนนรวม +20 คะแนน')).toBeInTheDocument();
    expect(screen.getByText('1 รายการ คะแนนรวม -5 คะแนน')).toBeInTheDocument();
  });
});
