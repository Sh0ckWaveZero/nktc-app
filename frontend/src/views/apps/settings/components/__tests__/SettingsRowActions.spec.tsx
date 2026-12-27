import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import type { SettingsEntity } from '../../settings.utils';
import SettingsRowActions from '../SettingsRowActions';

const PHONE_WIDTH = 390;
const DEFAULT_WIDTH = 1024;
const COMPACT_HEIGHT = '36px';
const PHONE_HEIGHT = '44px';
const LINKED_DELETE_REASON = 'ลบไม่ได้ เพราะยังมีข้อมูลใช้งานอยู่';
const ROW_ID = 'c1';

const classroom: SettingsEntity = { key: 'classroom', label: 'ห้องเรียน', fullLabel: 'ห้องเรียน' };
const department: SettingsEntity = { key: 'department', label: 'แผนก', fullLabel: 'แผนกวิชา' };
const program: SettingsEntity = { key: 'program', label: 'สาขา', fullLabel: 'สาขาวิชา' };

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

const renderActions = (entity: SettingsEntity, isLinked = false) => {
  const handlers = { onEdit: vi.fn(), onDelete: vi.fn() };

  render(
    <ThemeProvider theme={appTheme}>
      <SettingsRowActions entity={entity} id={ROW_ID} isLinked={isLinked} {...handlers} />
    </ThemeProvider>,
  );

  return handlers;
};

const heightOf = (id: string) => globalThis.getComputedStyle(document.getElementById(id) as HTMLElement).height;

afterEach(() => {
  vi.unstubAllGlobals();
  setViewportWidth(DEFAULT_WIDTH);
});

describe('SettingsRowActions', () => {
  it.each([
    ['classroom', classroom, 'แก้ไข ห้องเรียน', 'ลบ ห้องเรียน'],
    ['department', department, 'แก้ไข แผนกวิชา', 'ลบ แผนกวิชา'],
    ['program', program, 'แก้ไข สาขาวิชา', 'ลบ สาขาวิชา'],
  ])('shows the name of both actions of a %s row and names the record for screen readers', (_key, entity, editName, deleteName) => {
    setViewportWidth(DEFAULT_WIDTH);
    renderActions(entity);

    const edit = screen.getByRole('button', { name: editName });
    const remove = screen.getByRole('button', { name: deleteName });

    expect(edit).toHaveTextContent(/^แก้ไข$/);
    expect(remove).toHaveTextContent(/^ลบ$/);
    expect(edit).toHaveAttribute('id', `edit-${entity.key}-${ROW_ID}`);
    expect(remove).toHaveAttribute('id', `delete-${entity.key}-${ROW_ID}`);
    expect(remove).toHaveClass('MuiButton-colorError');
    expect(edit).not.toHaveClass('MuiButton-colorError');
  });

  it('edits the row when แก้ไข is pressed', () => {
    setViewportWidth(DEFAULT_WIDTH);
    const { onEdit, onDelete } = renderActions(department);

    fireEvent.click(screen.getByRole('button', { name: 'แก้ไข แผนกวิชา' }));

    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onDelete).not.toHaveBeenCalled();
  });

  it('deletes the row when ลบ is pressed and nothing else uses the record', () => {
    setViewportWidth(DEFAULT_WIDTH);
    const { onEdit, onDelete } = renderActions(department);

    const remove = screen.getByRole('button', { name: 'ลบ แผนกวิชา' });

    expect(remove).toHaveAttribute('aria-disabled', 'false');
    fireEvent.click(remove);

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onEdit).not.toHaveBeenCalled();
  });

  it('does not delete a record that is still in use and explains why', () => {
    setViewportWidth(DEFAULT_WIDTH);
    const { onDelete } = renderActions(department, true);

    const remove = screen.getByRole('button', { name: 'ลบ แผนกวิชา' });

    expect(remove).toHaveAttribute('aria-disabled', 'true');
    expect(remove).not.toHaveClass('MuiButton-colorError');
    expect(remove).toHaveAccessibleDescription(LINKED_DELETE_REASON);

    fireEvent.click(remove);

    expect(onDelete).not.toHaveBeenCalled();
  });

  it('keeps the actions 44px tall on a phone and 36px on a wide screen', () => {
    setViewportWidth(PHONE_WIDTH);
    renderActions(department);

    expect(heightOf(`edit-department-${ROW_ID}`)).toBe(PHONE_HEIGHT);
    expect(heightOf(`delete-department-${ROW_ID}`)).toBe(PHONE_HEIGHT);

    cleanup();
    setViewportWidth(DEFAULT_WIDTH);
    renderActions(department);

    expect(heightOf(`edit-department-${ROW_ID}`)).toBe(COMPACT_HEIGHT);
    expect(heightOf(`delete-department-${ROW_ID}`)).toBe(COMPACT_HEIGHT);
  });
});
