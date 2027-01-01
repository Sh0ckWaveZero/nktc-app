import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Button from '@mui/material/Button';
import { ThemeProvider } from '@mui/material/styles';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import createAppTheme from '../createAppTheme';
import { themeSettings } from './fixtures';

const renderWithMode = (mode: 'light' | 'dark', node: React.ReactElement) =>
  render(<ThemeProvider theme={createAppTheme(themeSettings(mode))}>{node}</ThemeProvider>);

describe('MuiAlert theme override', () => {
  it.each(['light', 'dark'] as const)('renders flat bordered alerts with crisp icons in %s mode', (mode) => {
    const { container } = renderWithMode(
      mode,
      <Alert severity='warning' action={<Button size='small'>ลองอีกครั้ง</Button>}>
        <AlertTitle>คำเตือน</AlertTitle>
        กรุณาตรวจสอบข้อมูล
      </Alert>,
    );

    const alert = screen.getByRole('alert');
    const style = window.getComputedStyle(alert);
    expect(style.boxShadow).toBe('none');
    expect(style.backgroundColor.toUpperCase()).toBe('#FFF7ED');
    expect(style.color.toUpperCase()).toBe('#B45309');
    expect(alert.className).toContain('MuiAlert-colorWarning');
    expect(container.querySelector('.lucide')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'ลองอีกครั้ง' })).toBeVisible();
    if (mode === 'dark') {
      const cssText = Array.from(document.querySelectorAll('style'))
        .map((tag) => tag.textContent ?? '')
        .join('\n');
      expect(cssText).toContain('#402D19');
      expect(cssText).toContain('#FFD08C');
    }
  });

  it('supports all four severities in standard and outlined variants', () => {
    renderWithMode(
      'light',
      <>
        <Alert severity='success'>สำเร็จ</Alert>
        <Alert severity='info'>ข้อมูล</Alert>
        <Alert severity='warning' variant='outlined'>
          แจ้งเตือน
        </Alert>
        <Alert severity='error' variant='outlined'>
          ผิดพลาด
        </Alert>
      </>,
    );

    expect(screen.getAllByRole('alert')).toHaveLength(4);
  });
});
