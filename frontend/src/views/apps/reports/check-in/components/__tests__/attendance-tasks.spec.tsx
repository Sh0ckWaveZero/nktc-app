import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import AttendanceTasks from '../attendance-tasks';

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock('@/@core/utils/http', () => ({ default: api }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { username: 'cover', teacher: { id: 'cover' } } }) }));
vi.mock('@/configs/api', () => ({ apiConfig: { endpoint: (s: string) => s } }));
vi.mock('@/components/student-identity', () => ({
  default: ({ fullName }: { fullName: string }) => <span>{fullName}</span>,
}));

it('shows the assigned room on the home page and requires a reason to return it', async () => {
  const client = new QueryClient();
  const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Bangkok' }).format(new Date());
  api.get.mockResolvedValue({
    data: {
      today: day,
      teachers: [],
      grants: [],
      history: [],
      rooms: [
        {
          id: 'c',
          name: 'Room A',
          mine: true,
          advisors: [],
          assignment: { id: 'a', teacherId: 'cover', author: 'Advisor' },
        },
        { id: 'd', name: 'Room B', mine: false, advisors: [] },
      ],
    },
  });
  const view = render(
    <QueryClientProvider client={client}>
      <AttendanceTasks home />
    </QueryClientProvider>,
  );
  expect(await screen.findByText('Room A')).toBeTruthy();
  expect(screen.queryByText('Room B')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'ส่งคืนงาน' }));
  const confirm = await screen.findByRole('button', { name: 'ยืนยัน' });
  expect(confirm.hasAttribute('disabled')).toBe(true);
  fireEvent.change(screen.getByLabelText(/เหตุผล/), { target: { value: 'Meeting' } });
  fireEvent.click(confirm);
  await waitFor(() =>
    expect(api.post).toHaveBeenCalledWith('/attendance/close', { id: 'a', action: 'returned', reason: 'Meeting' }),
  );
  view.unmount();
  client.clear();
});
