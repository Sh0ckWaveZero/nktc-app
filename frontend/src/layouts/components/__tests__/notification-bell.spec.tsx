import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import NotificationBell from '../notification-bell';

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), push: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: api.push }) }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { username: 'advisor' } }) }));
vi.mock('@/@core/utils/http', () => ({ default: api }));
vi.mock('@/configs/api', () => ({ apiConfig: { endpoint: (path: string) => path } }));

it('opens an attendance reminder, marks only that item read and navigates to check-in', async () => {
  const client = new QueryClient();
  api.get.mockResolvedValue({
    data: {
      unread: 1,
      items: [{ id: 'one', event: 'attendance:2026-12-31', message: 'ห้อง 1', createdAt: new Date().toISOString(), readAt: null }],
    },
  });
  const view = render(
    <QueryClientProvider client={client}>
      <NotificationBell />
    </QueryClientProvider>,
  );
  fireEvent.click(screen.getByLabelText('การแจ้งเตือน'));
  fireEvent.click(await screen.findByText('ห้อง 1'));
  await waitFor(() => expect(api.post).toHaveBeenCalledWith('/notifications/read', { id: 'one' }));
  await waitFor(() => expect(api.push).toHaveBeenCalledWith('/apps/reports/check-in'));
  view.unmount();
  client.clear();
});
