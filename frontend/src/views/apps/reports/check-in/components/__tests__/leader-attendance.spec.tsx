import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import LeaderControl from '../leader-control';
import LeaderJob from '../leader-job';

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock('@/@core/utils/http', () => ({ default: api }));
vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: { username: 'user', role: 'Student', teacher: { id: 'advisor' } } }),
}));
vi.mock('@/configs/api', () => ({ apiConfig: { endpoint: (path: string) => path } }));
vi.mock('@/components/student-identity', () => ({
  default: ({ fullName }: { fullName: string }) => <span>{fullName}</span>,
}));

const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Bangkok' }).format(new Date());
const students = ['a', 'b'].map((id) => ({
  id,
  studentId: id,
  user: { account: { firstName: 'Student', lastName: id, avatar: null } },
}));
let client: QueryClient;
const show = (children: ReactNode) => render(<QueryClientProvider client={client}>{children}</QueryClientProvider>);

beforeEach(() => {
  client = new QueryClient();
  api.post.mockResolvedValue({ data: {} });
});
afterEach(() => {
  cleanup();
  client.clear();
  api.get.mockReset();
  api.post.mockReset();
});

it('keeps existing marks when the class leader fills the remaining students as present', async () => {
  api.get.mockResolvedValue({
    data: {
      job: { id: 'task', day, name: 'Room A', status: 'returned', feedback: 'Check b', marks: { b: 'late' }, students },
    },
  });
  show(<LeaderJob />);
  fireEvent.click(await screen.findByRole('button', { name: 'แก้ไขรายชื่อ' }));
  expect(screen.getByText(/Check b/)).toBeTruthy();
  expect(screen.getByRole('button', { name: 'เหลืออีก 1 คน' }).hasAttribute('disabled')).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'คนที่เหลือมาทั้งหมด' }));
  fireEvent.click(screen.getByRole('button', { name: 'ส่งให้ครูตรวจสอบ' }));
  await waitFor(() =>
    expect(api.post).toHaveBeenCalledWith('/attendance/leader/submit', {
      id: 'task',
      marks: { a: 'present', b: 'late' },
    }),
  );
});

it('shows nothing to a student without a task', async () => {
  api.get.mockResolvedValue({ data: { job: null } });
  const view = show(<LeaderJob />);
  await waitFor(() => expect(api.get).toHaveBeenCalled());
  expect(view.container.innerHTML).toBe('');
});

it('saves the reviewed submission as the official report', async () => {
  api.get.mockResolvedValue({
    data: {
      students,
      task: { id: 'task', day, status: 'submitted', studentId: 'a', marks: { a: 'present', b: 'late' } },
    },
  });
  show(<LeaderControl classroomId='room' day={day} today={day} name='Room A' status='submitted' />);
  fireEvent.click(screen.getByRole('button', { name: 'ตรวจและรับรอง' }));
  const confirm = await screen.findByRole('button', { name: 'รับรองและบันทึก' });
  expect(screen.getByRole('button', { name: 'ส่งกลับให้แก้ไข' })).toBeInTheDocument();
  const groups = screen.getAllByRole('group').map((group) => group.getAttribute('aria-label'));
  expect(groups).toEqual(['สถานะของ Student b', 'สถานะของ Student a']);
  fireEvent.click(within(screen.getByRole('group', { name: 'สถานะของ Student b' })).getByText('ขาด'));
  fireEvent.click(confirm);
  await waitFor(() =>
    expect(api.post).toHaveBeenCalledWith(
      '/reportCheckIn',
      expect.objectContaining({
        leaderSubmissionId: 'task',
        teacherId: 'advisor',
        classroomId: 'room',
        checkInDate: day,
        present: ['a'],
        late: [],
        absent: ['b'],
      }),
    ),
  );
});
