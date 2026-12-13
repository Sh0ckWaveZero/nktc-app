import { render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ThemeComponent from '../ThemeComponent';
import { themeSettings } from './fixtures';

// OS ที่ผู้ใช้ใช้อยู่ ไม่เกี่ยวกับโหมดที่แอปตั้งไว้
const setSystemPrefersDark = (prefersDark: boolean) => {
  vi.mocked(window.matchMedia).mockImplementation(
    (query) =>
      ({
        matches: query.includes('dark') ? prefersDark : !prefersDark,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }) as unknown as ReturnType<typeof window.matchMedia>,
  );
};

const htmlClasses = () => document.documentElement.className.split(/\s+/).filter(Boolean);

describe('ThemeComponent color scheme', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.className = '';
  });

  it('should use the settings mode when the OS prefers the other scheme', async () => {
    setSystemPrefersDark(true);

    render(
      <ThemeComponent settings={themeSettings('light')}>
        <div>content</div>
      </ThemeComponent>,
    );

    await waitFor(() => expect(htmlClasses()).toContain('light'));
    expect(htmlClasses()).not.toContain('dark');
  });

  it('should not keep a color scheme left in storage by an earlier session', async () => {
    setSystemPrefersDark(true);
    window.localStorage.setItem('mui-mode', 'light');

    render(
      <ThemeComponent settings={themeSettings('dark')}>
        <div>content</div>
      </ThemeComponent>,
    );

    await waitFor(() => expect(htmlClasses()).toContain('dark'));
    expect(htmlClasses()).not.toContain('light');
  });

  it('should apply the settings mode on a first visit from a light OS', async () => {
    setSystemPrefersDark(false);

    render(
      <ThemeComponent settings={themeSettings('dark')}>
        <div>content</div>
      </ThemeComponent>,
    );

    await waitFor(() => expect(htmlClasses()).toContain('dark'));
    expect(htmlClasses()).not.toContain('light');
  });

  it('should follow the settings mode when it changes', async () => {
    setSystemPrefersDark(false);

    const { rerender } = render(
      <ThemeComponent settings={themeSettings('dark')}>
        <div>content</div>
      </ThemeComponent>,
    );
    await waitFor(() => expect(htmlClasses()).toContain('dark'));

    rerender(
      <ThemeComponent settings={themeSettings('light')}>
        <div>content</div>
      </ThemeComponent>,
    );

    await waitFor(() => expect(htmlClasses()).toContain('light'));
    expect(htmlClasses()).not.toContain('dark');
  });
});
