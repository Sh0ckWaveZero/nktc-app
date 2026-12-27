import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import Divider from '@mui/material/Divider';
import { ThemeProvider } from '@mui/material/styles';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import { RowActionMenuItem } from '@/@core/components/data-grid/row-actions';
import { ListAddButton, ListToolbar, ListToolsMenu } from '../index';

const TOOLBAR_ID = 'list-toolbar';
const BODY_ID = `${TOOLBAR_ID}-body`;
const MENU_BUTTON_ID = 'list-tools-menu-button';
const MENU_ID = `${MENU_BUTTON_ID}-menu`;

const onAdd = vi.fn();
const onExport = vi.fn();
const onDelete = vi.fn();

const toolIcon = (name: string) => <span aria-hidden data-testid={`${name}-icon`} />;

const exportTool = (
  <RowActionMenuItem id='export-button' icon={toolIcon('export')} label='ส่งออก Excel' onSelect={onExport} />
);

const renderWithTheme = (ui: ReactNode) => render(<ThemeProvider theme={appTheme}>{ui}</ThemeProvider>);

const renderFullToolbar = () =>
  renderWithTheme(
    <ListToolbar id={TOOLBAR_ID}>
      <label htmlFor='search-input'>ค้นหา</label>
      <input id='search-input' type='text' />
      <ListToolsMenu id={MENU_BUTTON_ID}>
        {exportTool}
        <Divider component='li' role='presentation' />
        <RowActionMenuItem
          id='delete-all-button'
          enabled={false}
          disabledReason='ไม่มีข้อมูล'
          icon={toolIcon('delete')}
          label='ลบทั้งหมด'
          onSelect={onDelete}
          destructive
        />
      </ListToolsMenu>
    </ListToolbar>,
  );

const getElementById = (id: string) => document.getElementById(id) as HTMLElement;

// จับปุ่มเมนูไว้ก่อนเปิด แล้วจึงรอเมนูปรากฏ ทุกเทสต์ที่แตะเครื่องมือต้องเปิดเมนูก่อนเพราะตัวเลือก mount เฉพาะตอนเปิด
const openToolsMenu = async () => {
  const menuButton = screen.getByRole('button', { name: 'จัดการข้อมูล' });

  fireEvent.click(menuButton);

  return { menuButton, menu: await screen.findByRole('menu') };
};

afterEach(() => {
  vi.clearAllMocks();
});

describe('ListToolbar', () => {
  it('renders exactly one row holding the fields and the tools menu', () => {
    const { container } = renderFullToolbar();

    const body = getElementById(BODY_ID);

    expect(within(body).getByRole('textbox', { name: 'ค้นหา' })).toBeInTheDocument();
    expect(within(body).getByRole('button', { name: 'จัดการข้อมูล' })).toBeInTheDocument();
    // แถวเดียวเท่านั้น ปุ่มเพิ่มของหน้าอยู่ใน PageHeader actions แล้ว จึงไม่มีแถวหัวเหลือให้วาด
    expect(container.firstElementChild).toBe(body);
  });

  it('omits the row when the page has no fields or tools', () => {
    const { container } = renderWithTheme(<ListToolbar id={TOOLBAR_ID} />);

    expect(document.getElementById(BODY_ID)).toBeNull();
    expect(container).toBeEmptyDOMElement();
  });

  it('runs the page add action when the add button is clicked', () => {
    renderWithTheme(
      <ListAddButton id='add-button' onClick={onAdd}>
        เพิ่มรายการ
      </ListAddButton>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'เพิ่มรายการ' }));

    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it('renders the add button as a link when it is given a component and an href', () => {
    renderWithTheme(
      <ListAddButton id='add-button' component='a' href='/apps/student/add'>
        เพิ่มนักเรียน
      </ListAddButton>,
    );

    const addLink = screen.getByRole('link', { name: 'เพิ่มนักเรียน' });

    expect(addLink).toHaveAttribute('href', '/apps/student/add');
    expect(addLink).toHaveClass('MuiButton-contained');
  });
});

describe('ListToolsMenu', () => {
  it('names the button and tells assistive technology that it opens a menu', () => {
    renderFullToolbar();

    const menuButton = screen.getByRole('button', { name: 'จัดการข้อมูล' });

    expect(menuButton).toHaveAttribute('id', MENU_BUTTON_ID);
    expect(menuButton).toHaveAttribute('aria-haspopup', 'menu');
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    expect(menuButton).not.toHaveAttribute('aria-controls');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(screen.queryByRole('menuitem')).toBeNull();
  });

  it('lets a page rename the button', () => {
    renderWithTheme(<ListToolsMenu id={MENU_BUTTON_ID} label='เครื่องมืออื่น ๆ'>{exportTool}</ListToolsMenu>);

    expect(screen.getByRole('button', { name: 'เครื่องมืออื่น ๆ' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'จัดการข้อมูล' })).toBeNull();
  });

  it('lists every tool as a menu item and points aria-controls at the menu', async () => {
    renderFullToolbar();

    const { menuButton, menu } = await openToolsMenu();

    expect(menu).toHaveAttribute('id', MENU_ID);
    expect(menu).toHaveAttribute('aria-label', 'จัดการข้อมูล');
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    expect(menuButton).toHaveAttribute('aria-controls', MENU_ID);
    expect(within(menu).getByRole('menuitem', { name: 'ส่งออก Excel' })).toHaveAttribute('id', 'export-button');
    expect(within(menu).getByRole('menuitem', { name: /^ลบทั้งหมด/ })).toHaveAttribute('id', 'delete-all-button');
    // เส้นคั่นเป็น li ที่ไม่มีบทบาท screen reader จึงไม่อ่านเป็นตัวเลือก
    expect(menu.querySelector('[role="presentation"]')).toBeInTheDocument();
    expect(within(menu).getAllByRole('menuitem')).toHaveLength(2);
    expect(within(menu).getByTestId('export-icon')).toHaveAttribute('aria-hidden');
  });

  it('closes the menu after a tool is selected and runs that tool only', async () => {
    renderFullToolbar();

    const { menuButton, menu } = await openToolsMenu();

    fireEvent.click(within(menu).getByRole('menuitem', { name: 'ส่งออก Excel' }));

    expect(onExport).toHaveBeenCalledTimes(1);
    expect(onDelete).not.toHaveBeenCalled();
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    expect(menuButton).not.toHaveAttribute('aria-controls');
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
  });

  it('closes the menu on Escape without running any tool', async () => {
    renderFullToolbar();

    const { menuButton, menu } = await openToolsMenu();

    fireEvent.keyDown(menu, { key: 'Escape' });

    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    expect(onExport).not.toHaveBeenCalled();
    expect(onDelete).not.toHaveBeenCalled();
  });

  it('keeps a disabled tool out of reach and gives its reason to assistive technology', async () => {
    renderFullToolbar();

    const { menu } = await openToolsMenu();
    const deleteItem = within(menu).getByRole('menuitem', { name: /^ลบทั้งหมด/ });

    expect(deleteItem).toHaveAttribute('aria-disabled', 'true');
    expect(deleteItem).toHaveTextContent('ไม่มีข้อมูล');
    expect(within(menu).getByRole('menuitem', { name: 'ส่งออก Excel' })).not.toHaveAttribute('aria-disabled');

    fireEvent.click(deleteItem);

    expect(onDelete).not.toHaveBeenCalled();
  });
});
