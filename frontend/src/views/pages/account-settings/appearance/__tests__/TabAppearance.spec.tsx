import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { SettingsProvider } from '@/@core/context/SettingsProvider';
import { initialSettings } from '@/@core/context/settingsContext';
import ThemeComponent from '@/@core/theme/ThemeComponent';
import TabAppearance from '../TabAppearance';

describe('TabAppearance font preference', () => {
  beforeEach(() => window.localStorage.clear());

  it('restores the New Year switch and clears it on reset', () => {
    const panel = (
      <ThemeComponent settings={initialSettings}>
        <SettingsProvider storageKey='appearance-user'>
          <TabAppearance />
        </SettingsProvider>
      </ThemeComponent>
    );
    const { unmount } = render(panel);
    const toggle = () => screen.getByLabelText('ธีมปีใหม่');
    expect(toggle()).not.toBeChecked();
    fireEvent.click(toggle());
    unmount();
    render(panel);
    expect(toggle()).toBeChecked();
    fireEvent.click(toggle());
    expect(toggle()).not.toBeChecked();
    fireEvent.click(toggle());
    fireEvent.click(screen.getByRole('button', { name: 'คืนค่าเริ่มต้น' }));
    expect(toggle()).not.toBeChecked();
  });

  it('offers the system default and all six Thai fonts, then persists a personal selection', async () => {
    render(
      <ThemeComponent settings={initialSettings}>
        <SettingsProvider storageKey='appearance-user'>
          <TabAppearance />
        </SettingsProvider>
      </ThemeComponent>,
    );

    const select = screen.getByRole('combobox');
    fireEvent.mouseDown(select);
    expect(await screen.findByRole('option', { name: 'ตามระบบ' })).toBeInTheDocument();
    for (const font of ['Anuphan', 'IBM Plex Sans Thai', 'Kanit', 'Noto Sans Thai', 'OpenEkkamai', 'Prompt', 'Sarabun']) {
      expect(screen.getByRole('option', { name: font })).toBeInTheDocument();
    }

    fireEvent.click(screen.getByRole('option', { name: 'Prompt' }));
    await waitFor(() => expect(JSON.parse(window.localStorage.getItem('appearance-user') ?? '{}')).toMatchObject({ fontFamily: 'Prompt' }));
  });
});
