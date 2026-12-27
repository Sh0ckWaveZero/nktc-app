import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import type { DailyReportRow } from '../../daily-report.types';
import DailyCheckInEditRowAction from '../DailyCheckInEditRowAction';

const PHONE_WIDTH = 390;
const DEFAULT_WIDTH = 1024;
const COMPACT_HEIGHT = '36px';
const PHONE_HEIGHT = '44px';
const BUTTON_ID = 'edit-flagpole-check-in-button-row-1';

interface HappyDomWindow extends globalThis.Window {
  happyDOM?: { setViewport: (viewport: { width: number; height?: number }) => void };
}

// happy-dom ประเมิน @media ของ sx จากความกว้าง viewport ไม่ใช่จาก matchMedia และ cache computed style ต่อ element จึงต้องตั้งทั้งสองอย่างก่อน render
const setViewportWidth = (width: number) => {
  const isNarrow = width < appTheme.breakpoints.values.sm;

  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: isNarrow && query.includes('max-width'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  }));

  (window as unknown as HappyDomWindow).happyDOM?.setViewport({ width });
};

const row: DailyReportRow = {
  id: 'row-1',
  student: { id: 's-1', studentId: '1001', status: 'normal' },
  account: { title: 'นาย', firstName: 'ชื่อ1', lastName: 'สกุล' },
  teacher: { account: { title: 'ครู', firstName: 'ใจดี', lastName: 'มาก' } },
  checkInStatus: 'absent',
};

const heightOf = () => globalThis.getComputedStyle(document.getElementById(BUTTON_ID) as HTMLElement).height;

afterEach(() => {
  vi.unstubAllGlobals();
  setViewportWidth(DEFAULT_WIDTH);
});

describe('DailyCheckInEditRowAction', () => {
  it('shows แก้ไข as a text button with a stable id and no ⋮ menu', () => {
    setViewportWidth(DEFAULT_WIDTH);
    render(
      <ThemeProvider theme={appTheme}>
        <DailyCheckInEditRowAction id={BUTTON_ID} disabled={false} row={row} onEdit={vi.fn()} />
      </ThemeProvider>,
    );

    const button = screen.getByRole('button', { name: 'แก้ไข' });

    expect(button).toHaveAttribute('id', BUTTON_ID);
    expect(button).toHaveClass('MuiButton-text', 'MuiButton-sizeSmall');
    expect(button).toBeEnabled();
    expect(document.querySelector('[aria-haspopup="menu"]')).toBeNull();
  });

  it('opens the edit form of its own row when pressed', () => {
    setViewportWidth(DEFAULT_WIDTH);
    const onEdit = vi.fn();
    render(
      <ThemeProvider theme={appTheme}>
        <DailyCheckInEditRowAction id={BUTTON_ID} disabled={false} row={row} onEdit={onEdit} />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'แก้ไข' }));

    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledWith(row);
  });

  it('stays disabled for an intern and does not open the form', () => {
    setViewportWidth(DEFAULT_WIDTH);
    const onEdit = vi.fn();
    render(
      <ThemeProvider theme={appTheme}>
        <DailyCheckInEditRowAction id={BUTTON_ID} disabled row={row} onEdit={onEdit} />
      </ThemeProvider>,
    );

    const button = screen.getByRole('button', { name: 'แก้ไข' });

    expect(button).toBeDisabled();
    fireEvent.click(button);

    expect(onEdit).not.toHaveBeenCalled();
  });

  it('is 44px tall on a phone and 36px on a wide screen', () => {
    setViewportWidth(PHONE_WIDTH);
    const { unmount } = render(
      <ThemeProvider theme={appTheme}>
        <DailyCheckInEditRowAction id={BUTTON_ID} disabled={false} row={row} onEdit={vi.fn()} />
      </ThemeProvider>,
    );

    expect(heightOf()).toBe(PHONE_HEIGHT);

    unmount();
    setViewportWidth(DEFAULT_WIDTH);
    render(
      <ThemeProvider theme={appTheme}>
        <DailyCheckInEditRowAction id={BUTTON_ID} disabled={false} row={row} onEdit={vi.fn()} />
      </ThemeProvider>,
    );

    expect(heightOf()).toBe(COMPACT_HEIGHT);
  });
});
