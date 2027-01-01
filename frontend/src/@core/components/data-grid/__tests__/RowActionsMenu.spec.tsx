import { ThemeProvider } from '@mui/material/styles';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import { RowActionMenuItem, RowActionsInlineContext, RowActionsMenu } from '../row-actions';

const DEFAULT_WIDTH = 1024;

interface HappyDomWindow extends globalThis.Window {
  happyDOM?: { setViewport: (viewport: { width: number }) => void };
}

const setViewportWidth = (width: number) => (window as unknown as HappyDomWindow).happyDOM?.setViewport({ width });

const renderMenu = ({ isInline = false } = {}) => {
  const handlers = { onEdit: vi.fn(), onRowClick: vi.fn() };
  render(
    <ThemeProvider theme={appTheme}>
      <RowActionsInlineContext.Provider value={isInline}>
        <div onClick={handlers.onRowClick}>
          <RowActionsMenu rowId='1' label='สมชาย'>
            <RowActionMenuItem id='view-1' icon={null} label='ดูข้อมูล' href='/view/1' />
            <RowActionMenuItem id='edit-1' icon={null} label='แก้ไข' onSelect={handlers.onEdit} />
          </RowActionsMenu>
        </div>
      </RowActionsInlineContext.Provider>
    </ThemeProvider>,
  );

  return handlers;
};

const getButton = () => screen.getByRole('button', { name: 'ตัวเลือกของสมชาย' });

afterEach(() => setViewportWidth(DEFAULT_WIDTH));

describe('RowActionsMenu', () => {
  it('runs the chosen action, closes, and never clicks the row underneath', async () => {
    const { onEdit, onRowClick } = renderMenu();

    fireEvent.click(getButton());
    fireEvent.click(screen.getByRole('menuitem', { name: 'แก้ไข' }));

    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onRowClick).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });

  it('puts the keyboard focus on the first action and moves with the arrow keys', async () => {
    renderMenu();

    fireEvent.click(getButton());
    const view = screen.getByRole('menuitem', { name: 'ดูข้อมูล' });
    await waitFor(() => expect(view).toHaveFocus());
    fireEvent.keyDown(view, { key: 'ArrowDown' });

    expect(screen.getByRole('menuitem', { name: 'แก้ไข' })).toHaveFocus();
  });

  it('lists the actions right away where there is room for them', () => {
    const { onEdit } = renderMenu({ isInline: true });

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'ดูข้อมูล' })).toHaveAttribute('href', '/view/1');
    fireEvent.click(screen.getByRole('menuitem', { name: 'แก้ไข' }));

    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it.each([
    [390, '44px'],
    [DEFAULT_WIDTH, '36px'],
  ])('is large enough to tap at %ipx wide', (width, size) => {
    setViewportWidth(width);
    renderMenu();

    expect(globalThis.getComputedStyle(getButton())).toMatchObject({ height: size, width: size });
  });
});
