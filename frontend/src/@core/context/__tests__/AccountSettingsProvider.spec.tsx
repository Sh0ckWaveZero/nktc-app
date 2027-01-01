import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { useSettings } from '@/@core/hooks/useSettings';
import httpClient from '@/@core/utils/http';
import AccountSettingsProvider from '../AccountSettingsProvider';
import { pickAppearance } from '../appearance-preference';
import { initialSettings } from '../settingsContext';

vi.mock('@/@core/utils/http', () => ({ default: { get: vi.fn(), put: vi.fn() } }));

const Reader = () => {
  const { settings, saveSettings } = useSettings();
  return <button onClick={() => saveSettings({ ...settings, fontFamily: 'Kanit' })}>{settings.fontFamily}</button>;
};

const mount = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AccountSettingsProvider storageKey='test-user' userId='u1'>
        <Reader />
      </AccountSettingsProvider>
    </QueryClientProvider>,
  );

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.setItem('test-user', JSON.stringify({ fontFamily: 'Prompt' }));
});

it('imports cached preferences when the account has no saved appearance', async () => {
  vi.mocked(httpClient.get).mockResolvedValue({ data: { userId: 'u1', appearance: null } });
  mount();
  await waitFor(() =>
    expect(httpClient.put).toHaveBeenCalledWith('/auth/me/appearance', {
      userId: 'u1',
      appearance: { ...pickAppearance(initialSettings), fontFamily: 'Prompt' },
    }),
  );
});

it('syncs an existing local fireworks preference without replacing other account settings', async () => {
  localStorage.setItem('test-user', JSON.stringify({ isNewYearEnabled: true }));
  const appearance = { ...pickAppearance(initialSettings), isNewYearEnabled: undefined, fontFamily: 'Prompt' };
  vi.mocked(httpClient.get).mockResolvedValue({ data: { userId: 'u1', appearance: JSON.parse(JSON.stringify(appearance)) } });
  mount();
  await waitFor(() =>
    expect(httpClient.put).toHaveBeenCalledWith('/auth/me/appearance', {
      userId: 'u1',
      appearance: { ...appearance, isNewYearEnabled: true },
    }),
  );
});

it('uses the account preference before syncing subsequent changes', async () => {
  const appearance = { ...pickAppearance(initialSettings), fontFamily: 'Sarabun', isNewYearEnabled: true };
  vi.mocked(httpClient.get).mockResolvedValue({ data: { userId: 'u1', appearance } });
  mount();
  const button = await screen.findByText('Sarabun');
  expect(JSON.parse(localStorage.getItem('test-user') ?? '{}').isNewYearEnabled).toBe(true);
  expect(httpClient.put).not.toHaveBeenCalled();
  expect(JSON.parse(localStorage.getItem('test-user') ?? '{}').fontFamily).toBe('Sarabun');
  fireEvent.click(button);
  await waitFor(() =>
    expect(httpClient.put).toHaveBeenCalledWith('/auth/me/appearance', {
      userId: 'u1',
      appearance: { ...appearance, fontFamily: 'Kanit' },
    }),
  );
});

it('never renders the default appearance before the stored one', () => {
  vi.mocked(httpClient.get).mockReturnValue(new Promise(() => {}));
  const fonts: string[] = [];
  const Recorder = () => {
    fonts.push(useSettings().settings.fontFamily);
    return null;
  };
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AccountSettingsProvider storageKey='test-user' userId='u1'>
        <Recorder />
      </AccountSettingsProvider>
    </QueryClientProvider>,
  );
  expect(new Set(fonts)).toEqual(new Set(['Prompt']));
});
