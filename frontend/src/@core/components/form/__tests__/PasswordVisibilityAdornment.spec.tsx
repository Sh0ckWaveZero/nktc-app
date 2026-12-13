import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import PasswordVisibilityAdornment from '../PasswordVisibilityAdornment';

// ripple ของ MUI อัปเดต state แบบ async หลัง mousedown นอก act() และไม่ใช่สิ่งที่ spec นี้ทดสอบ จึงปิดไว้
const theme = createTheme({ components: { MuiButtonBase: { defaultProps: { disableRipple: true } } } });

const renderAdornment = (showPassword: boolean, onToggle = vi.fn()) => {
  render(<PasswordVisibilityAdornment showPassword={showPassword} onToggle={onToggle} />, {
    wrapper: ({ children }: { children: ReactNode }) => <ThemeProvider theme={theme}>{children}</ThemeProvider>,
  });

  return screen.getByRole('button', { name: 'สลับการแสดงรหัสผ่านปัจจุบัน' });
};

describe('PasswordVisibilityAdornment', () => {
  it('should be a named button so screen reader users know what it does', () => {
    expect(renderAdornment(false)).toBeInTheDocument();
  });

  it('should toggle on click and keep focus on the password field on mouse down', () => {
    const onToggle = vi.fn();
    const button = renderAdornment(true, onToggle);

    fireEvent.click(button);
    // focus ต้องอยู่ที่ช่องรหัสผ่าน จึงยกเลิก default ของ mousedown ซึ่ง dispatch คืน false เมื่อเหตุการณ์ถูกยกเลิก
    expect(fireEvent.mouseDown(button)).toBe(false);

    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});
