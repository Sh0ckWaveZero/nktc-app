import { createMongoAbility } from '@casl/ability';
import type { ReactNode } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import AbilityContext from '@/layouts/components/acl/AbilityContext';

// ต้องตรงกับ SEARCH_DEBOUNCE_MS ใน Autocomplete.tsx
const SEARCH_DEBOUNCE_MS = 250;

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  /** q ทุกค่าที่ component ส่งให้ useStudentsSearch เรียงตามลำดับ */
  queries: [] as string[],
  /** q เดียวที่ mock จะคืนนักเรียนให้ เลียนแบบ server ที่ค้นตามคำจริง */
  studentQuery: 'สมชาย',
  isFetching: false,
  // ให้มากกว่า STUDENT_RESULT_LIMIT เพื่อทดสอบว่าตัดเหลือ 5
  students: Array.from({ length: 7 }, (_, index) => ({
    id: `s-${index + 1}`,
    user: { account: { title: 'นาย', firstName: 'สมชาย', lastName: `ทดสอบ${index + 1}` } },
    classroom: { name: `ปวช.${index + 1}/1` },
  })),
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: mocks.push }) }));

vi.mock('next/link', () => ({
  default: ({ children, href }: { children: ReactNode; href?: string }) => <a href={href ?? '/'}>{children}</a>,
}));

// mock ต้องขึ้นกับ q จริง ๆ จึงจะพิสูจน์ได้ว่าไม่ค้นนักเรียนก่อน debounce หรือก่อนครบ 2 ตัวอักษร
vi.mock('@/hooks/queries/useStudents', () => ({
  useStudentsSearch: (params?: { q?: string }) => {
    const q = params?.q ?? '';
    mocks.queries.push(q);
    const isStudentSearch = q === mocks.studentQuery;

    return {
      data: isStudentSearch && !mocks.isFetching ? mocks.students : undefined,
      isFetching: isStudentSearch && mocks.isFetching,
    };
  },
}));

vi.mock('@/navigation/vertical', () => ({
  default: () => [
    { title: 'หน้าหลัก', path: '/home', action: 'read', subject: 'home-page' },
    { sectionTitle: 'บุคลากรและนักเรียน', action: 'read', subject: 'manage-data' },
    { title: 'ครู / บุคลากร', path: '/apps/teacher/list', action: 'read', subject: 'teacher-page' },
    { title: 'นักเรียน', path: '/apps/student/list', action: 'read', subject: 'student-page' },
  ],
}));

import AutocompleteComponent from '../Autocomplete';

const ability = createMongoAbility([{ action: 'manage', subject: 'all' }]);

// จอ desktop — media query แบบ min-width เป็น true
const stubDesktop = () =>
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('min-width'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  }));

const buildUi = (hidden = false) => (
  <AbilityContext.Provider value={ability}>
    <ThemeProvider theme={appTheme}>
      <AutocompleteComponent hidden={hidden} />
    </ThemeProvider>
  </AbilityContext.Provider>
);

const openPalette = (hidden = false) => {
  const view = render(buildUi(hidden));
  const trigger = screen.getByRole('button', { name: 'ค้นหาเมนู' });
  fireEvent.click(trigger);

  return { trigger, input: screen.getByRole('combobox'), rerenderPalette: () => view.rerender(buildUi(hidden)) };
};

const getOptions = () => within(screen.getByRole('listbox')).getAllByRole('option');
const getSelectedOptions = () => screen.getAllByRole('option', { selected: true });
// ต้องรอภายใน act ไม่งั้น transition ของ Dialog ที่จบช้ากว่านี้จะอัปเดต state นอก act แล้วเตือน
const waitPastDebounce = async () => {
  await act(async () => {
    await new Promise<void>((resolve) => setTimeout(resolve, SEARCH_DEBOUNCE_MS + 100));
  });
};

describe('Autocomplete search palette', () => {
  beforeEach(stubDesktop);
  beforeEach(() => {
    mocks.queries.length = 0;
    mocks.studentQuery = 'สมชาย';
    mocks.isFetching = false;
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    mocks.push.mockClear();
  });

  it('opens from the trigger into a combobox and a listbox of every menu', () => {
    const { input } = openPalette();

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(input).toHaveAttribute('placeholder', 'ค้นหาชื่อคนหรือไปยัง…');
    expect(getOptions().map((option) => option.textContent)).toEqual(['หน้าหลัก', 'ครู / บุคลากร', 'นักเรียน']);
  });

  it('puts the rows under the heading of their menu section', () => {
    openPalette();

    expect(within(screen.getByRole('group', { name: 'ทั่วไป' })).getAllByRole('option')).toHaveLength(1);
    expect(within(screen.getByRole('group', { name: 'บุคลากรและนักเรียน' })).getAllByRole('option')).toHaveLength(2);
  });

  it('offers a close button only when it covers the whole screen', async () => {
    openPalette(true);

    fireEvent.click(screen.getByRole('button', { name: 'ปิดการค้นหา' }));

    await waitFor(() => expect(screen.queryByRole('combobox')).not.toBeInTheDocument());
  });

  it('names the trigger from its own text and keeps the shortcut caption out of that name', () => {
    render(buildUi());
    const trigger = screen.getByRole('button', { name: 'ค้นหาเมนู' });

    expect(trigger).toHaveAttribute('id', 'menu-search-trigger');
    expect(trigger).not.toHaveAttribute('aria-label');
    expect(screen.getByText('⌘ K')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('names the dialog after its hidden title', () => {
    openPalette();

    expect(screen.getByRole('dialog', { name: 'ค้นหาเมนู' })).toContainElement(screen.getByRole('combobox'));
  });

  it('opens with the Ctrl or Cmd + K shortcut', () => {
    render(buildUi());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });

    expect(screen.getByRole('dialog', { name: 'ค้นหาเมนู' })).toBeInTheDocument();
  });

  it('renders the dialog full screen when the layout hides the vertical app bar', () => {
    openPalette(true);

    expect(screen.getByRole('dialog', { name: 'ค้นหาเมนู' })).toHaveClass('MuiDialog-paperFullScreen');
  });

  it('filters menus by what is typed', () => {
    const { input } = openPalette();

    fireEvent.change(input, { target: { value: 'ครู' } });

    expect(getOptions()).toHaveLength(1);
    expect(getOptions()[0]).toHaveTextContent('ครู / บุคลากร');
    expect(screen.queryByText('หน้าหลัก')).not.toBeInTheDocument();
  });

  it('closes with Escape and clears the query for the next opening', async () => {
    const { trigger, input } = openPalette();
    fireEvent.change(input, { target: { value: 'ครู' } });
    expect(getOptions()).toHaveLength(1);

    fireEvent.keyDown(input, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('combobox')).not.toBeInTheDocument());

    fireEvent.click(trigger);

    expect(screen.getByRole('combobox')).toHaveValue('');
    expect(getOptions()).toHaveLength(3);
  });

  it('moves the active row with ArrowDown and selects it with Enter', () => {
    const { input } = openPalette();

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(mocks.push).toHaveBeenCalledWith('/apps/teacher/list');
  });

  it('wraps from the first row to the last with ArrowUp and selects it with Enter', () => {
    const { input } = openPalette();

    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(input).toHaveAttribute('aria-activedescendant', 'menu-search-option-2');

    fireEvent.keyDown(input, { key: 'Enter' });

    expect(mocks.push).toHaveBeenCalledWith('/apps/student/list');
  });

  it('links the combobox to the listbox and to the single highlighted option', () => {
    const { input } = openPalette();

    // listbox เป็น ul และ option เป็น li ตามกฎ ARIA
    expect(screen.getByRole('listbox').tagName).toBe('UL');
    expect(getOptions().every((option) => option.tagName === 'LI')).toBe(true);
    expect(input).toHaveAttribute('aria-controls', screen.getByRole('listbox').id);
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(input).toHaveAttribute('aria-autocomplete', 'list');
    expect(input).toHaveAttribute('aria-activedescendant', 'menu-search-option-0');
    expect(document.getElementById('menu-search-option-0')).toBe(getOptions()[0]);
    expect(getSelectedOptions()).toEqual([getOptions()[0]]);

    fireEvent.keyDown(input, { key: 'ArrowDown' });

    expect(input).toHaveAttribute('aria-activedescendant', 'menu-search-option-1');
    expect(getSelectedOptions()).toEqual([getOptions()[1]]);
  });

  it('highlights the row under the pointer', () => {
    const { input } = openPalette();
    const [, second] = getOptions();

    fireEvent.mouseMove(second);

    expect(second).toHaveAttribute('aria-selected', 'true');
    expect(input).toHaveAttribute('aria-activedescendant', second.id);
    expect(getSelectedOptions()).toEqual([second]);
  });

  it('scrolls the highlighted row into view when the keyboard moves it', () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => undefined);

    try {
      const { input } = openPalette();
      const options = getOptions();
      scrollIntoView.mockClear();

      fireEvent.keyDown(input, { key: 'ArrowDown' });
      fireEvent.keyDown(input, { key: 'ArrowDown' });

      expect(scrollIntoView).toHaveBeenLastCalledWith({ block: 'nearest' });
      expect(scrollIntoView.mock.contexts.at(-1)).toBe(options[2]);
    } finally {
      scrollIntoView.mockRestore();
    }
  });

  it('ignores Enter while an IME composition is in progress', () => {
    const { input } = openPalette();

    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });

    expect(mocks.push).not.toHaveBeenCalled();
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('never asks the API for students while the query is shorter than two characters', async () => {
    const { input } = openPalette();

    fireEvent.change(input, { target: { value: 'ส' } });
    await waitPastDebounce();

    expect(mocks.queries.every((q) => q === '')).toBe(true);
    expect(screen.queryByText('นายสมชาย ทดสอบ1')).not.toBeInTheDocument();
  });

  it('asks the API for students only after the debounce and shows at most five', async () => {
    const { input } = openPalette();

    fireEvent.change(input, { target: { value: 'สมชาย' } });

    // ยังไม่ครบ 250ms จึงยังไม่ยิง API และยังไม่มีแถวนักเรียน
    expect(mocks.queries).not.toContain('สมชาย');
    expect(screen.queryByText('นายสมชาย ทดสอบ1')).not.toBeInTheDocument();

    await screen.findByText('นายสมชาย ทดสอบ1');

    expect(mocks.queries).toContain('สมชาย');
    expect(screen.getByText('ปวช.1/1')).toBeInTheDocument();
    expect(getOptions()).toHaveLength(5);
    expect(screen.getByText('นายสมชาย ทดสอบ5')).toBeInTheDocument();
    expect(screen.queryByText('นายสมชาย ทดสอบ6')).not.toBeInTheDocument();
  });

  it('navigates to the student shown in the highlighted row on Enter', async () => {
    const { input } = openPalette();

    fireEvent.change(input, { target: { value: 'สมชาย' } });
    await screen.findByText('นายสมชาย ทดสอบ1');

    fireEvent.keyDown(input, { key: 'Enter' });

    expect(mocks.push).toHaveBeenCalledWith('/apps/student/view/s-1');
  });

  it('moves from the last menu row into the first student row with ArrowDown', async () => {
    mocks.studentQuery = 'นัก';
    const { input } = openPalette();

    fireEvent.change(input, { target: { value: 'นัก' } });
    await screen.findByText('นายสมชาย ทดสอบ1');

    // เมนู "นักเรียน" เป็นแถวเมนูเดียวที่ตรง ตามด้วยนักเรียน 5 คน
    expect(getOptions()).toHaveLength(6);
    expect(getOptions()[0]).toHaveTextContent('นักเรียน');

    fireEvent.keyDown(input, { key: 'ArrowDown' });

    expect(input).toHaveAttribute('aria-activedescendant', 'menu-search-option-1');
    expect(getOptions()[1]).toHaveTextContent('นายสมชาย ทดสอบ1');
    expect(getSelectedOptions()).toEqual([getOptions()[1]]);

    fireEvent.keyDown(input, { key: 'Enter' });

    expect(mocks.push).toHaveBeenCalledWith('/apps/student/view/s-1');
  });

  it('keeps the highlighted row in place when student results arrive', async () => {
    mocks.studentQuery = 'apps';
    const { input } = openPalette();

    fireEvent.change(input, { target: { value: 'apps' } });
    expect(getOptions()).toHaveLength(2);

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(input).toHaveAttribute('aria-activedescendant', 'menu-search-option-1');

    await screen.findByText('นายสมชาย ทดสอบ1');

    expect(getOptions()).toHaveLength(7);
    expect(input).toHaveAttribute('aria-activedescendant', 'menu-search-option-1');
    expect(getSelectedOptions()).toEqual([getOptions()[1]]);
    expect(getOptions()[1]).toHaveTextContent('นักเรียน');

    fireEvent.keyDown(input, { key: 'Enter' });

    expect(mocks.push).toHaveBeenCalledWith('/apps/student/list');
  });

  it('shows a loading status instead of the empty state while students are being searched', async () => {
    mocks.studentQuery = 'ไม่มี';
    mocks.isFetching = true;
    const { input, rerenderPalette } = openPalette();

    fireEvent.change(input, { target: { value: 'ไม่มี' } });

    expect(await screen.findByRole('status')).toHaveTextContent('กำลังค้นหา…');
    expect(screen.queryByText(/ไม่พบเมนู/)).not.toBeInTheDocument();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    mocks.isFetching = false;
    mocks.studentQuery = 'อื่น ๆ';
    rerenderPalette();

    expect(await screen.findByText('ไม่พบเมนูที่ตรงกับ “ไม่มี”')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('keeps the empty state outside the listbox', () => {
    const { input } = openPalette();

    // ตัวอักษรเดียวที่ไม่ตรงกับเมนูใด และสั้นเกินกว่าจะค้นนักเรียน
    fireEvent.change(input, { target: { value: 'x' } });

    const emptyState = screen.getByText('ไม่พบเมนูที่ตรงกับ “x”');
    expect(emptyState.closest('[role="listbox"]')).toBeNull();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    // ไม่มี listbox อยู่ จึงต้องไม่ชี้ไปหา id ที่ไม่มีจริง
    expect(input).not.toHaveAttribute('aria-controls');
    expect(input).not.toHaveAttribute('aria-activedescendant');
  });
});
