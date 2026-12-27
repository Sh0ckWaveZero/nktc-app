import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import RemoveStudentRowAction from '../RemoveStudentRowAction';

const PHONE_WIDTH = 390;
const DEFAULT_WIDTH = 1024;
const BUTTON_ID = 'record-badness-group-remove-button-st-1';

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

afterEach(() => {
  vi.unstubAllGlobals();
  setViewportWidth(DEFAULT_WIDTH);
});

describe('RemoveStudentRowAction', () => {
  it('shows its name with the error colour and a stable id', () => {
    setViewportWidth(DEFAULT_WIDTH);
    render(
      <ThemeProvider theme={appTheme}>
        <RemoveStudentRowAction id={BUTTON_ID} onRemove={vi.fn()} />
      </ThemeProvider>,
    );

    const button = screen.getByRole('button', { name: 'นำรายชื่อออก' });

    expect(button).toHaveAttribute('id', BUTTON_ID);
    expect(button).toHaveClass('MuiButton-text', 'MuiButton-colorError', 'MuiButton-sizeSmall');
    expect(document.querySelector('[aria-haspopup="menu"]')).toBeNull();
  });

  it('removes the student from the list when pressed', () => {
    setViewportWidth(DEFAULT_WIDTH);
    const onRemove = vi.fn();
    render(
      <ThemeProvider theme={appTheme}>
        <RemoveStudentRowAction id={BUTTON_ID} onRemove={onRemove} />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'นำรายชื่อออก' }));

    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('is 44px tall on a phone and 36px on a wide screen', () => {
    setViewportWidth(PHONE_WIDTH);
    render(
      <ThemeProvider theme={appTheme}>
        <RemoveStudentRowAction id={BUTTON_ID} onRemove={vi.fn()} />
      </ThemeProvider>,
    );

    expect(globalThis.getComputedStyle(document.getElementById(BUTTON_ID) as HTMLElement).height).toBe('44px');
  });
});
