import { use } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SettingsContext } from '../settingsContext';
import { SettingsProvider } from '../SettingsProvider';

const SettingsReader = () => {
  const { settings, saveSettings } = use(SettingsContext);

  return (
    <>
      <span>font-scale:{settings.fontScale}</span>
      <span>font-family:{settings.fontFamily}</span>
      <span>mode:{settings.mode}</span>
      <span>
        look:{settings.colorPreset},{settings.cornerRadius},{settings.modePreference}
      </span>
      <button type='button' onClick={() => saveSettings({ ...settings, modePreference: 'system' })}>
        follow device
      </button>
      <button type='button' onClick={() => saveSettings({ ...settings, fontScale: 1.25 })}>
        enlarge
      </button>
      <button type='button' onClick={() => saveSettings({ ...settings, fontFamily: 'Prompt' })}>
        choose font
      </button>
    </>
  );
};

describe('SettingsProvider', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('อ่านและบันทึกการตั้งค่าด้วย storage key ของผู้ใช้แต่ละคน', async () => {
    window.localStorage.setItem('nktc-settings:user-a', JSON.stringify({ fontScale: 1.125, fontFamily: 'Sarabun' }));
    window.localStorage.setItem('nktc-settings:user-b', JSON.stringify({ fontScale: 1, fontFamily: 'Anuphan' }));

    render(
      <SettingsProvider storageKey='nktc-settings:user-a'>
        <SettingsReader />
      </SettingsProvider>,
    );

    await waitFor(() => expect(screen.getByText('font-scale:1.125')).toBeInTheDocument());
    expect(screen.getByText('font-family:Sarabun')).toBeInTheDocument();

    act(() => screen.getByRole('button', { name: 'choose font' }).click());

    expect(JSON.parse(window.localStorage.getItem('nktc-settings:user-a') ?? '{}')).toMatchObject({ fontScale: 1.125, fontFamily: 'Prompt' });
    expect(JSON.parse(window.localStorage.getItem('nktc-settings:user-b') ?? '{}')).toMatchObject({ fontScale: 1, fontFamily: 'Anuphan' });
  });

  const renderWith = (stored: object) => {
    window.localStorage.setItem('settings', JSON.stringify(stored));
    render(
      <SettingsProvider>
        <SettingsReader />
      </SettingsProvider>,
    );
  };

  it('restores the look the user picked', async () => {
    renderWith({ colorPreset: 'purple', cornerRadius: 'large', modePreference: 'light' });

    expect(await screen.findByText('look:purple,large,light')).toBeInTheDocument();
    expect(screen.getByText('mode:light')).toBeInTheDocument();
  });

  it('falls back to the default look when the stored one is unknown', async () => {
    renderWith({ colorPreset: 'toString', cornerRadius: 9, modePreference: 'neon', fontScale: 1.25, fontFamily: 'toString' });

    await screen.findByText('font-scale:1.25');
    expect(screen.getByText('font-family:system')).toBeInTheDocument();
    expect(screen.getByText('look:blue,medium,light')).toBeInTheDocument();
  });

  it('keeps the mode of settings stored before the preference existed', async () => {
    renderWith({ mode: 'light' });

    expect(await screen.findByText('look:blue,medium,light')).toBeInTheDocument();
    expect(screen.getByText('mode:light')).toBeInTheDocument();
  });

  it('follows the device, also when it changes later', async () => {
    let matches = false;
    let notify = () => {};
    vi.stubGlobal('matchMedia', () => ({
      get matches() {
        return matches;
      },
      addEventListener: (_type: string, listener: () => void) => (notify = listener),
      removeEventListener: () => {},
    }));

    renderWith({ mode: 'dark' });
    act(() => screen.getByRole('button', { name: 'follow device' }).click());
    expect(screen.getByText('mode:light')).toBeInTheDocument();

    matches = true;
    act(() => notify());
    expect(screen.getByText('mode:dark')).toBeInTheDocument();

    vi.unstubAllGlobals();
  });
});
