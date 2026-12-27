import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';
import SdqRowActions from '../SdqRowActions';

const PHONE_WIDTH = 390;
const DEFAULT_WIDTH = 1024;
const COMPACT_HEIGHT = '36px';
const PHONE_HEIGHT = '44px';
const ROW_ID = 'row-1';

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

const buildRow = (hasRecord = false): TeacherVisitStudentRow => ({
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
  visitDetail: hasRecord ? { sdqAssessments: [{ id: 'assessment-1' }] } : null,
});

const renderActions = (row: TeacherVisitStudentRow) => {
  const handlers = { onAssess: vi.fn(), onShowHistory: vi.fn() };

  render(
    <ThemeProvider theme={appTheme}>
      <SdqRowActions row={row} {...handlers} />
    </ThemeProvider>,
  );

  return handlers;
};

const heightOf = (id: string) => globalThis.getComputedStyle(document.getElementById(id) as HTMLElement).height;

afterEach(() => {
  vi.unstubAllGlobals();
  setViewportWidth(DEFAULT_WIDTH);
});

describe('SdqRowActions', () => {
  it('offers only เริ่มประเมิน when the student has no assessment yet', () => {
    setViewportWidth(DEFAULT_WIDTH);
    renderActions(buildRow(false));

    const assess = screen.getByRole('button', { name: 'เริ่มประเมิน' });

    expect(assess).toHaveAttribute('id', `sdq-assess-row-button-${ROW_ID}`);
    expect(assess).toHaveClass('MuiButton-outlined', 'MuiButton-sizeSmall');
    expect(screen.queryByRole('button', { name: 'ประวัติ' })).toBeNull();
    expect(document.querySelector('[aria-haspopup="menu"]')).toBeNull();
  });

  it('offers ประเมินใหม่ outlined first and ประวัติ text second when an assessment exists', () => {
    setViewportWidth(DEFAULT_WIDTH);
    renderActions(buildRow(true));

    const assess = screen.getByRole('button', { name: 'ประเมินใหม่' });
    const history = screen.getByRole('button', { name: 'ประวัติ' });

    expect(assess).toHaveAttribute('id', `sdq-assess-row-button-${ROW_ID}`);
    expect(history).toHaveAttribute('id', `sdq-history-row-button-${ROW_ID}`);
    expect(assess).toHaveClass('MuiButton-outlined');
    expect(history).toHaveClass('MuiButton-text');
    expect(screen.getAllByRole('button')).toEqual([assess, history]);
  });

  it('starts the assessment and opens the history with the row', () => {
    setViewportWidth(DEFAULT_WIDTH);
    const row = buildRow(true);
    const { onAssess, onShowHistory } = renderActions(row);

    fireEvent.click(screen.getByRole('button', { name: 'ประเมินใหม่' }));

    expect(onAssess).toHaveBeenCalledTimes(1);
    expect(onAssess).toHaveBeenCalledWith(row);
    expect(onShowHistory).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'ประวัติ' }));

    expect(onShowHistory).toHaveBeenCalledTimes(1);
    expect(onShowHistory).toHaveBeenCalledWith(row);
    expect(onAssess).toHaveBeenCalledTimes(1);
  });

  it('keeps both actions 44px tall on a phone and 36px on a wide screen', () => {
    setViewportWidth(PHONE_WIDTH);
    renderActions(buildRow(true));

    expect(heightOf(`sdq-assess-row-button-${ROW_ID}`)).toBe(PHONE_HEIGHT);
    expect(heightOf(`sdq-history-row-button-${ROW_ID}`)).toBe(PHONE_HEIGHT);

    cleanup();
    setViewportWidth(DEFAULT_WIDTH);
    renderActions(buildRow(true));

    expect(heightOf(`sdq-assess-row-button-${ROW_ID}`)).toBe(COMPACT_HEIGHT);
    expect(heightOf(`sdq-history-row-button-${ROW_ID}`)).toBe(COMPACT_HEIGHT);
  });
});
