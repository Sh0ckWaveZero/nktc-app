import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';
import VisitRowActions from '../VisitRowActions';

const PHONE_WIDTH = 390;
const DEFAULT_WIDTH = 1024;
const COMPACT_HEIGHT = '36px';
const PHONE_HEIGHT = '44px';
const ROW_ID = 'v-1';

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

const buildRow = (overrides: Partial<TeacherVisitStudentRow> = {}): TeacherVisitStudentRow => ({
  id: ROW_ID,
  studentKey: 'key-1',
  studentId: '6601',
  fullName: 'สมชาย ใจดี',
  classroomId: 'room-1',
  classroomName: 'ปวช.1',
  visitId: null,
  visitDate: null,
  visitNo: null,
  academicYear: '2569',
  visitStatus: 'pending',
  images: [],
  ...overrides,
});

const renderActions = (row: TeacherVisitStudentRow) => {
  const handlers = { onOpenDetail: vi.fn(), onOpenRecord: vi.fn() };

  render(
    <ThemeProvider theme={appTheme}>
      <VisitRowActions row={row} {...handlers} />
    </ThemeProvider>,
  );

  return handlers;
};

const heightOf = (id: string) => globalThis.getComputedStyle(document.getElementById(id) as HTMLElement).height;

afterEach(() => {
  vi.unstubAllGlobals();
  setViewportWidth(DEFAULT_WIDTH);
});

describe('VisitRowActions', () => {
  it('offers ดู outlined first and บันทึกเยี่ยมบ้าน text second when the visit is not recorded', () => {
    setViewportWidth(DEFAULT_WIDTH);
    renderActions(buildRow());

    const view = screen.getByRole('button', { name: 'ดูข้อมูล สมชาย ใจดี' });
    const record = screen.getByRole('button', { name: 'บันทึกเยี่ยมบ้าน สมชาย ใจดี' });

    expect(view).toHaveTextContent(/^ดู$/);
    expect(record).toHaveTextContent(/^บันทึกเยี่ยมบ้าน$/);
    expect(view).toHaveAttribute('id', `visit-view-button-${ROW_ID}`);
    expect(record).toHaveAttribute('id', `visit-action-button-${ROW_ID}`);
    expect(view).toHaveClass('MuiButton-outlined', 'MuiButton-sizeSmall');
    expect(record).toHaveClass('MuiButton-text', 'MuiButton-sizeSmall');

    const buttons = screen.getAllByRole('button');

    expect(buttons).toEqual([view, record]);
  });

  it('offers แก้ไขบันทึก when the visit is already recorded', () => {
    setViewportWidth(DEFAULT_WIDTH);
    renderActions(buildRow({ visitId: 'visit-1', visitStatus: 'recorded' }));

    expect(screen.getByRole('button', { name: 'แก้ไขบันทึก สมชาย ใจดี' })).toHaveTextContent(/^แก้ไขบันทึก$/);
    expect(screen.queryByRole('button', { name: /บันทึกเยี่ยมบ้าน/ })).toBeNull();
  });

  it('opens the detail from ดู and the record form from the second button', () => {
    setViewportWidth(DEFAULT_WIDTH);
    const row = buildRow();
    const { onOpenDetail, onOpenRecord } = renderActions(row);

    fireEvent.click(screen.getByRole('button', { name: 'ดูข้อมูล สมชาย ใจดี' }));

    expect(onOpenDetail).toHaveBeenCalledTimes(1);
    expect(onOpenDetail).toHaveBeenCalledWith(row);
    expect(onOpenRecord).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'บันทึกเยี่ยมบ้าน สมชาย ใจดี' }));

    expect(onOpenRecord).toHaveBeenCalledTimes(1);
    expect(onOpenRecord).toHaveBeenCalledWith(row);
    expect(onOpenDetail).toHaveBeenCalledTimes(1);
  });

  it('renders no ⋮ menu because the row has no other action', () => {
    setViewportWidth(DEFAULT_WIDTH);
    renderActions(buildRow());

    expect(document.querySelector('[aria-haspopup="menu"]')).toBeNull();
  });

  it('keeps both actions 44px tall on a phone and 36px on a wide screen', () => {
    setViewportWidth(PHONE_WIDTH);
    renderActions(buildRow());

    expect(heightOf(`visit-view-button-${ROW_ID}`)).toBe(PHONE_HEIGHT);
    expect(heightOf(`visit-action-button-${ROW_ID}`)).toBe(PHONE_HEIGHT);

    cleanup();
    setViewportWidth(DEFAULT_WIDTH);
    renderActions(buildRow());

    expect(heightOf(`visit-view-button-${ROW_ID}`)).toBe(COMPACT_HEIGHT);
    expect(heightOf(`visit-action-button-${ROW_ID}`)).toBe(COMPACT_HEIGHT);
  });
});
