import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import VisitListPage from '../VisitListPage';

const hoisted = vi.hoisted(() => ({
  user: {
    id: 'user-1',
    role: 'Teacher',
    teacherOnClassroom: ['room-1'],
  },
  loading: false,
  isInitialized: true,
  students: [] as Array<Record<string, unknown>>,
}));

vi.mock('@/hooks/useAuth', () => ({ useAuth: () => hoisted }));
vi.mock('@/hooks/queries/useVisits', () => ({
  useTeacherVisitStudents: () => ({ data: hoisted.students, isLoading: false }),
}));
// happy-dom ไม่มี breakpoint จริง ให้ถือว่าเป็นจอใหญ่เสมอ
vi.mock('@mui/material/useMediaQuery', () => ({ default: () => false }));

// DataGrid ใช้ virtualization ที่ happy-dom รองรับไม่เต็ม จึงเรนเดอร์ชื่อนักเรียนเป็น div แทน
vi.mock('@/views/apps/visit/list/VisitDetailDialog', () => ({
  default: () => <div data-testid='visit-detail-dialog' />,
}));
vi.mock('@/views/apps/visit/list/VisitFormDialog', () => ({ default: () => <div data-testid='visit-form-dialog' /> }));
vi.mock('@/@core/components/data-grid/AppDataGrid', () => ({
  default: ({ rows }: { rows: Array<{ id: string; fullName: string }> }) => (
    <div data-testid='visit-list-grid'>
      {rows.map((row) => (
        <div key={row.id}>{row.fullName}</div>
      ))}
    </div>
  ),
}));

const buildStudent = (index: number, visitStatus: 'recorded' | 'pending') => ({
  id: `student-${index}`,
  studentKey: `key-${index}`,
  studentId: `660${index}`,
  fullName: `นักเรียน${index} ทดสอบ`,
  classroomId: 'room-1',
  classroomName: 'ปวช.1',
  visitId: null,
  visitDate: null,
  visitNo: null,
  academicYear: '2568',
  visitStatus,
  images: [],
});

const renderPage = () =>
  render(
    <ThemeProvider theme={appTheme}>
      <VisitListPage />
    </ThemeProvider>,
  );

describe('VisitListPage', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/apps/visit/list');
    hoisted.user = { id: 'user-1', role: 'Teacher', teacherOnClassroom: ['room-1'] };
    hoisted.loading = false;
    hoisted.isInitialized = true;
    hoisted.students = [];
  });

  it('shows the role notice without filters or grid for a non-teacher', () => {
    hoisted.user = { id: 'user-1', role: 'Admin', teacherOnClassroom: [] };
    renderPage();

    expect(screen.getByText('หน้านี้สำหรับครูที่ปรึกษาเท่านั้น')).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'สถานะบันทึก' })).not.toBeInTheDocument();
    expect(screen.queryByTestId('visit-list-grid')).not.toBeInTheDocument();
  });

  it('shows the classroom notice for a teacher without advisor classrooms', () => {
    hoisted.user = { id: 'user-1', role: 'Teacher', teacherOnClassroom: [] };
    renderPage();

    expect(screen.getByText(/ยังไม่พบห้องที่คุณเป็นครูที่ปรึกษาในหน้าตั้งค่าบัญชี/)).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'สถานะบันทึก' })).not.toBeInTheDocument();
    expect(screen.queryByTestId('visit-list-grid')).not.toBeInTheDocument();
  });

  it('shows the progress and the student rows for a teacher with advisor classrooms', () => {
    hoisted.students = [buildStudent(1, 'recorded'), buildStudent(2, 'recorded'), buildStudent(3, 'pending')];
    renderPage();

    expect(screen.getByText('บันทึกแล้ว 2 จาก 3 คน')).toBeInTheDocument();
    expect(screen.getByText('นักเรียน1 ทดสอบ')).toBeInTheDocument();
    expect(screen.getByText('นักเรียน2 ทดสอบ')).toBeInTheDocument();
    expect(screen.getByText('นักเรียน3 ทดสอบ')).toBeInTheDocument();
  });

  it('lists the students still waiting for a record first, each group by student id', () => {
    hoisted.students = [
      buildStudent(4, 'pending'),
      buildStudent(1, 'recorded'),
      buildStudent(3, 'recorded'),
      buildStudent(2, 'pending'),
    ];
    renderPage();

    const names = [...screen.getByTestId('visit-list-grid').children].map((row) => row.textContent);
    expect(names).toEqual(['นักเรียน2 ทดสอบ', 'นักเรียน4 ทดสอบ', 'นักเรียน1 ทดสอบ', 'นักเรียน3 ทดสอบ']);
  });

  it('filters by status without changing the counts of the other statuses', () => {
    hoisted.students = [buildStudent(1, 'recorded'), buildStudent(2, 'recorded'), buildStudent(3, 'pending')];
    renderPage();

    fireEvent.click(screen.getByRole('button', { name: 'รอบันทึก (1)' }));

    expect(screen.queryByText('นักเรียน1 ทดสอบ')).not.toBeInTheDocument();
    expect(screen.getByText('นักเรียน3 ทดสอบ')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'บันทึกแล้ว (2)' })).toBeInTheDocument();
    expect(screen.getByText('บันทึกแล้ว 2 จาก 3 คน')).toBeInTheDocument();
  });

  it('filters the student rows by the search text', () => {
    hoisted.students = [buildStudent(1, 'recorded'), buildStudent(2, 'pending')];
    renderPage();

    expect(screen.getByText('นักเรียน1 ทดสอบ')).toBeInTheDocument();
    expect(screen.getByText('นักเรียน2 ทดสอบ')).toBeInTheDocument();

    const searchInput = document.getElementById('visit-list-search-input') as HTMLInputElement;
    fireEvent.change(searchInput, { target: { value: '6602' } });

    expect(screen.queryByText('นักเรียน1 ทดสอบ')).not.toBeInTheDocument();
    expect(screen.getByText('นักเรียน2 ทดสอบ')).toBeInTheDocument();
  });
});
