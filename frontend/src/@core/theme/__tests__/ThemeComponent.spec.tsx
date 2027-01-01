import { render, waitFor } from '@testing-library/react';
import { useTheme } from '@mui/material/styles';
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

  it('mounts the full-screen fireworks only while the New Year theme is enabled', () => {
    const settings = themeSettings('light');
    const { container, rerender } = render(
      <ThemeComponent settings={{ ...settings, isNewYearEnabled: true }}>{null}</ThemeComponent>,
    );
    const overlay = container.querySelector('#new-year-fireworks');
    expect(overlay).toHaveStyle({ position: 'fixed', pointerEvents: 'none' });
    expect(window.getComputedStyle(overlay as HTMLElement).backgroundImage).toContain('new-year-fireworks-fullscreen.svg');
    rerender(<ThemeComponent settings={{ ...settings, isNewYearEnabled: false }}>{null}</ThemeComponent>);
    expect(container.querySelector('#new-year-fireworks')).toBeNull();
  });

  it('switches the shared runtime font variable when published branding changes', async () => {
    setSystemPrefersDark(false);
    const { rerender } = render(
      <ThemeComponent settings={themeSettings('light')} systemFontFamily='Prompt'>
        <div>content</div>
      </ThemeComponent>,
    );
    await waitFor(() => expect(window.getComputedStyle(document.documentElement).getPropertyValue('--font-app')).toContain('Prompt'));

    rerender(
      <ThemeComponent settings={themeSettings('light')} systemFontFamily='Sarabun'>
        <div>content</div>
      </ThemeComponent>,
    );
    await waitFor(() => expect(window.getComputedStyle(document.documentElement).getPropertyValue('--font-app')).toContain('Sarabun'));
  });

  it('serves a bundled family without a Google Fonts request', async () => {
    setSystemPrefersDark(false);
    const { rerender } = render(
      <ThemeComponent settings={themeSettings('light')} systemFontFamily='OpenEkkamai'>
        <div>content</div>
      </ThemeComponent>,
    );
    await waitFor(() => expect(window.getComputedStyle(document.documentElement).getPropertyValue('--font-app')).toContain('"OpenEkkamai"'));
    expect(document.getElementById('nktc-brand-font')).toBeNull();

    rerender(
      <ThemeComponent settings={{ ...themeSettings('light'), fontFamily: 'Prompt' }} systemFontFamily='OpenEkkamai'>
        <div>content</div>
      </ThemeComponent>,
    );
    await waitFor(() => expect(document.getElementById('nktc-brand-font')).toHaveAttribute('href', expect.stringContaining('family=Prompt')));
  });

  it('updates surface and control radius for all appearance choices without remounting', async () => {
    setSystemPrefersDark(false);
    const RadiusProbe = () => {
      const theme = useTheme();

      return <div data-testid='theme-radius-probe' data-theme-radius={theme.shape.borderRadius} />;
    };
    const selected = { ...themeSettings('light'), cornerRadius: 'small' as const };
    const { rerender } = render(
      <ThemeComponent settings={selected}>
        <RadiusProbe />
      </ThemeComponent>,
    );

    await waitFor(() => {
      const styles = window.getComputedStyle(document.documentElement);
      expect(styles.getPropertyValue('--shape-surface').trim()).toBe('4px');
      expect(styles.getPropertyValue('--shape-control').trim()).toBe('3px');
    });
    expect(document.querySelector('[data-testid="theme-radius-probe"]')).toHaveAttribute('data-theme-radius', '4');

    rerender(
      <ThemeComponent settings={{ ...selected, cornerRadius: 'medium' }}>
        <RadiusProbe />
      </ThemeComponent>,
    );
    await waitFor(() => {
      const styles = window.getComputedStyle(document.documentElement);
      expect(styles.getPropertyValue('--shape-surface').trim()).toBe('8px');
      expect(styles.getPropertyValue('--shape-control').trim()).toBe('6px');
    });
    expect(document.querySelector('[data-testid="theme-radius-probe"]')).toHaveAttribute('data-theme-radius', '8');

    rerender(
      <ThemeComponent settings={{ ...selected, cornerRadius: 'large' }}>
        <RadiusProbe />
      </ThemeComponent>,
    );
    await waitFor(() => {
      const styles = window.getComputedStyle(document.documentElement);
      expect(styles.getPropertyValue('--shape-surface').trim()).toBe('14px');
      expect(styles.getPropertyValue('--shape-control').trim()).toBe('10px');
    });
    expect(document.querySelector('[data-testid="theme-radius-probe"]')).toHaveAttribute('data-theme-radius', '14');
  });

  it('uses the personal font choice until the user switches back to the college default', async () => {
    setSystemPrefersDark(false);
    const selected = { ...themeSettings('light'), fontFamily: 'Prompt' as const };
    const { rerender } = render(
      <ThemeComponent settings={selected} systemFontFamily='Sarabun'>
        <div>content</div>
      </ThemeComponent>,
    );
    await waitFor(() => expect(window.getComputedStyle(document.documentElement).getPropertyValue('--font-app')).toContain('Prompt'));

    rerender(
      <ThemeComponent settings={{ ...selected, fontFamily: 'system' }} systemFontFamily='Sarabun'>
        <div>content</div>
      </ThemeComponent>,
    );
    await waitFor(() => expect(window.getComputedStyle(document.documentElement).getPropertyValue('--font-app')).toContain('Sarabun'));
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
