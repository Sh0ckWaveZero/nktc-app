import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ThemeComponent from '@/@core/theme/ThemeComponent';
import type { Settings } from '@/@core/context/settingsContext';
import { DEFAULT_FONT_SCALE } from '@/@core/utils/font-scale';
import { ITEMS_PER_PAGE } from '../constants';
import type { Teacher } from '../utils/teacherUtils';
import TeacherListPage from '../TeacherListPage';

const hoisted = vi.hoisted(() => ({
  hookResult: {} as Record<string, unknown>,
  toggleAddUserDrawer: vi.fn(),
  retryLoadTeachers: vi.fn(),
  addTeacherDrawer: vi.fn(),
  handleFilter: vi.fn(),
  handlePaginationModelChange: vi.fn(),
  fetchAllTeachers: vi.fn(),
  isMobile: false,
  isImporting: false,
}));

const xlsx = vi.hoisted(() => ({
  jsonToSheet: vi.fn(),
  bookNew: vi.fn(),
  bookAppendSheet: vi.fn(),
  writeFile: vi.fn(),
}));

vi.mock('xlsx', () => ({
  utils: {
    json_to_sheet: xlsx.jsonToSheet,
    book_new: xlsx.bookNew,
    book_append_sheet: xlsx.bookAppendSheet,
  },
  writeFile: xlsx.writeFile,
}));

vi.mock('../hooks/useTeacherList', () => ({ useTeacherList: () => hoisted.hookResult }));
vi.mock('@/@core/hooks/useResponsive', () => ({
  useResponsive: () => ({
    isMobile: hoisted.isMobile,
    isTablet: false,
    isDesktop: false,
    isLarge: false,
    mounted: true,
  }),
}));
vi.mock('@/hooks/queries', () => ({
  fetchAllTeachers: hoisted.fetchAllTeachers,
  useImportTeachers: () => ({ mutate: vi.fn(), isPending: hoisted.isImporting }),
  useResetMfaForAdmin: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useResetPasskeyForAdmin: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

// ตัวโหลดของ drawer แสดงโลโก้วิทยาลัย ซึ่งอ่านค่าจากการตั้งค่าระบบ
vi.mock('@/hooks/queries/useSystemSettings', () => ({
  useSystemSettings: () => ({ settings: { branding: { logoLight: null, logoDark: null } } }),
}));
vi.mock('next/link', () => ({
  default: ({
    href,
    prefetch,
    passHref,
    children,
    ...rest
  }: {
    href: string;
    prefetch?: boolean;
    passHref?: boolean;
    children: ReactNode;
  }) => (
    <a href={href} data-prefetch={String(prefetch)} data-pass-href={String(passHref)} {...rest}>
      {children}
    </a>
  ),
}));

// Iconify ดาวน์โหลดไอคอนจาก network ตอน render ในเทสต์ จึงแทนด้วย element เปล่า ๆ

vi.mock('../AddUserDrawer', () => ({
  default: () => {
    hoisted.addTeacherDrawer();
    return <div data-testid='add-teacher-drawer' />;
  },
}));

// เปิดเมนูแถวจะโหลด dialog ที่เกี่ยวล่วงหน้า dialog สองตัว import zod ซึ่งโหลดในสภาพแวดล้อมเทสต์ไม่ได้ จึงใช้ stub
vi.mock('@/views/apps/admin/teacher/DialogEditUserInfo', () => ({ default: () => null }));
vi.mock('@/views/apps/admin/teacher/ResetPasswordDialog', () => ({ default: () => null }));
vi.mock('../AddClassroomDrawer', () => ({ default: () => null }));

// happy-dom ไม่มี layout: ให้ DataGrid เห็นพื้นที่แสดงผลก่อน virtualization
const RECT = {
  x: 0,
  y: 0,
  top: 0,
  left: 0,
  right: 1200,
  bottom: 800,
  width: 1200,
  height: 800,
  toJSON: () => ({}),
};

Object.defineProperties(HTMLElement.prototype, {
  getBoundingClientRect: { configurable: true, value: () => RECT },
  clientWidth: { configurable: true, get: () => RECT.width },
  clientHeight: { configurable: true, get: () => RECT.height },
  offsetWidth: { configurable: true, get: () => RECT.width },
  offsetHeight: { configurable: true, get: () => RECT.height },
});

// MUI เตือนว่าเมนูแถวสูงเกินจอเมื่อความสูงของ RECT เกิน viewport หักขอบ 16px ของ popover จึงขยาย viewport ให้ครอบ
Object.defineProperty(window, 'innerHeight', { configurable: true, value: RECT.height + 16 });

const buildTeacher = (index: number): Teacher => ({
  id: `t-${index}`,
  status: 'active',
  user: {
    id: `u-${index}`,
    username: `user${index}`,
    role: 'Teacher',
    account: { id: `a-${index}`, firstName: `ชื่อ${index}`, lastName: `นามสกุล${index}` },
  },
});

const teachers = [buildTeacher(1), buildTeacher(2)];

const noop = () => {};

const settings: Settings = {
  themeColor: 'primary',
  mode: 'light',
  modePreference: 'light',
  colorPreset: 'blue',
  cornerRadius: 'medium',
  direction: 'ltr',
  appBarBlur: false,
  navCollapsed: false,
  contentWidth: 'boxed',
  verticalNavToggleType: 'accordion',
  fontScale: DEFAULT_FONT_SCALE,
  fontFamily: 'system',
  skin: 'default',
};

const renderPage = () =>
  render(<TeacherListPage />, {
    wrapper: ({ children }: { children: ReactNode }) => <ThemeComponent settings={settings}>{children}</ThemeComponent>,
  });

// เครื่องมือทั้งหมดอยู่ในเมนู "จัดการข้อมูล" ซึ่ง mount ตัวเลือกเฉพาะตอนเปิด ทุกเทสต์ที่แตะเครื่องมือจึงต้องเปิดเมนูก่อน
const openToolsMenu = async () => {
  fireEvent.click(screen.getByRole('button', { name: 'จัดการข้อมูล' }));

  return screen.findByRole('menu');
};

const buildHookResult = (overrides: Record<string, unknown> = {}) => ({
  searchValue: '',
  pageSize: 10,
  addUserOpen: false,
  addClassroomOpen: false,
  currentData: null,
  openDialogEdit: false,
  openDialogDelete: false,
  openChangePassword: false,
  openResetLoginDays: false,
  currentTeacher: null,
  teachers,
  totalCount: teachers.length,
  allTeacherCount: teachers.length,
  activeTeacherCount: 1,
  classroomAssignedCount: 1,
  page: 0,
  hasNextPage: false,
  isFetchingNextPage: false,
  isSubmittingClassroom: false,
  isLoadingTeachers: false,
  isLoadError: false,
  isResettingLoginDays: false,
  isAdmin: true,
  defaultValue: [],
  handlePaginationModelChange: hoisted.handlePaginationModelChange,
  handleFilter: noop,
  toggleAddUserDrawer: hoisted.toggleAddUserDrawer,
  toggleAddClassroomDrawer: noop,
  onSubmittedClassroom: noop,
  handleEdit: noop,
  handleDelete: noop,
  handleChangePassword: noop,
  handleOpenResetLoginDays: noop,
  onHandleEditClose: noop,
  onHandleChangePasswordClose: noop,
  handleDeleteClose: noop,
  handleResetLoginDaysClose: noop,
  handleEditTeacher: noop,
  handleChangePasswordTeacher: noop,
  onHandleAddTeacher: noop,
  handleDeleteConfirm: noop,
  handleResetLoginDaysConfirm: noop,
  handleAddClassroom: noop,
  handleLoadMore: noop,
  refreshTeachers: noop,
  retryLoadTeachers: hoisted.retryLoadTeachers,
  ...overrides,
});

describe('TeacherListPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    hoisted.isMobile = false;
    hoisted.isImporting = false;
    hoisted.hookResult = buildHookResult();
    xlsx.bookNew.mockReturnValue({ sheets: [] });
    xlsx.jsonToSheet.mockReturnValue({});
  });

  it('should render one link per row and not prefetch it on viewport', async () => {
    renderPage();

    const grid = await screen.findByRole('grid');
    expect(await within(grid).findByText('@user1')).toBeInTheDocument();
    expect(within(grid).getByText('ชื่อ2 นามสกุล2')).toBeInTheDocument();

    // แถวละ 1 ลิงก์ชื่อที่ไม่ prefetch — นับเฉพาะลิงก์ชื่อ เพราะปุ่ม ดู ในคอลัมน์ปุ่มแถวเป็นลิงก์ของตัวเอง
    const links = within(grid)
      .getAllByRole('link')
      .filter((link) => link.getAttribute('data-prefetch') === 'false');

    expect(links).toHaveLength(teachers.length);
    expect(links[0]).toHaveAttribute('href', '/apps/user/view/t-1');
    expect(links[0]).toHaveAttribute('data-prefetch', 'false');
  });

  it('should show the load error instead of the grid and retry on request', () => {
    hoisted.hookResult = buildHookResult({ isLoadError: true, teachers: [] });

    renderPage();

    expect(screen.getByText('โหลดรายชื่อไม่สำเร็จ')).toBeInTheDocument();
    expect(screen.queryByRole('grid')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'ลองใหม่' }));

    expect(hoisted.retryLoadTeachers).toHaveBeenCalledTimes(1);
  });

  it('should not load the add teacher drawer until it is opened', async () => {
    const { rerender } = renderPage();

    expect(hoisted.addTeacherDrawer).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'เพิ่มครู / บุคลากร' }));

    expect(hoisted.toggleAddUserDrawer).toHaveBeenCalledTimes(1);

    hoisted.hookResult = buildHookResult({ addUserOpen: true });
    rerender(<TeacherListPage />);

    await waitFor(() => expect(screen.getByTestId('add-teacher-drawer')).toBeInTheDocument());
  });

  it('should keep the add button in the page header and outside the list card', () => {
    renderPage();

    const header = within(document.getElementById('teacher-list-header') as HTMLElement);
    const addButton = header.getByRole('button', { name: 'เพิ่มครู / บุคลากร' });

    expect(addButton).toHaveAttribute('id', 'add-teacher-button');
    expect(document.getElementById('teacher-list-card')).not.toContainElement(addButton);

    fireEvent.click(addButton);

    expect(hoisted.toggleAddUserDrawer).toHaveBeenCalledTimes(1);
  });

  it('should defer rendering only for mobile cards after the first page', async () => {
    hoisted.isMobile = true;
    hoisted.hookResult = buildHookResult({
      teachers: Array.from({ length: 12 }, (_, i) => buildTeacher(i + 1)),
    });

    renderPage();

    await screen.findByText('ชื่อ1 นามสกุล1');

    const injectedCss = [...document.querySelectorAll('style')].map((style) => style.textContent ?? '').join('\n');
    const deferredClasses = [
      ...injectedCss.matchAll(
        /\.([a-zA-Z0-9_-]+)\{[^{}]*content-visibility:auto;[^{}]*contain-intrinsic-block-size[^{}]*\}/g,
      ),
    ].map((match) => match[1]);

    expect(deferredClasses.length).toBeGreaterThan(0);

    const isDeferred = (card: Element) => deferredClasses.some((className) => card.className.includes(className));

    const cards = document.querySelectorAll('#teacher-mobile-list-container .MuiCard-root');
    expect(cards).toHaveLength(12);
    expect(isDeferred(cards[0])).toBe(false);
    expect(isDeferred(cards[ITEMS_PER_PAGE - 1])).toBe(false);
    expect(isDeferred(cards[ITEMS_PER_PAGE])).toBe(true);
    expect(isDeferred(cards[11])).toBe(true);
  });

  it('should give every icon-only control an accessible name', async () => {
    renderPage();

    expect(screen.getByLabelText('เลือกไฟล์ Excel สำหรับนำเข้าข้อมูลครู')).toHaveAttribute('type', 'file');
    expect(screen.getByRole('textbox', { name: 'ค้นหาครู / บุคลากร' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'เพิ่มครู / บุคลากร' })).toBeInTheDocument();

    const menu = await openToolsMenu();

    expect(within(menu).getByRole('menuitem', { name: 'ดาวน์โหลดแบบฟอร์ม' })).toBeInTheDocument();
    expect(within(menu).getByRole('menuitem', { name: 'นำเข้าข้อมูลครู (.xlsx)' })).toBeInTheDocument();
    expect(within(menu).getByRole('menuitem', { name: 'ส่งออกข้อมูลครู (.xlsx)' })).toBeInTheDocument();
    expect(within(menu).getByRole('menuitem', { name: 'รีเซ็ตวันเข้าใช้งาน' })).toBeInTheDocument();
  });

  it('should expose the tools menu as a single named button', () => {
    renderPage();

    const toolsButton = screen.getByRole('button', { name: 'จัดการข้อมูล' });

    expect(toolsButton).toHaveAttribute('id', 'teacher-tools-menu-button');
    expect(toolsButton).toHaveAttribute('aria-haspopup', 'menu');
    expect(toolsButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('should announce to screen readers which tool is busy', () => {
    hoisted.isImporting = true;

    renderPage();

    expect(screen.getAllByRole('status').map((status) => status.textContent)).toContain('กำลังนำเข้าข้อมูล');
  });

  it('should render the page title as the only level 1 heading and name the grid after it', async () => {
    renderPage();

    const headings = screen.getAllByRole('heading', { level: 1 });

    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent('ครู / บุคลากร');
    expect(await screen.findByRole('grid')).toHaveAccessibleName(/ครู \/ บุคลากร/);
  });

  it('should name each row menu after its teacher and expose whether it is open', async () => {
    renderPage();

    const grid = await screen.findByRole('grid');
    await within(grid).findByText('@user1');
    const firstMenuButton = screen.getByRole('button', { name: 'ตัวเลือกอื่น ๆ ของชื่อ1 นามสกุล1' });

    expect(screen.getAllByRole('button', { name: /ตัวเลือกอื่น ๆ ของ/ })).toHaveLength(teachers.length);
    expect(firstMenuButton).toHaveAttribute('aria-haspopup', 'menu');
    expect(firstMenuButton).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(firstMenuButton);

    expect(firstMenuButton).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menu')).toHaveAttribute('id', 'teacher-row-menu-t-1');
    expect(firstMenuButton).toHaveAttribute('aria-controls', 'teacher-row-menu-t-1');
  });

  it('should keep menu items as the only children of the row menu', async () => {
    renderPage();
    await screen.findByRole('grid');

    fireEvent.click(document.getElementById('teacher-row-options-t-1') as HTMLElement);

    const menu = await screen.findByRole('menu');

    expect(menu.children.length).toBeGreaterThan(0);
    // ลูกของ ul[role="menu"] ได้แก่ตัวเลือกและเส้นคั่น li ที่ไม่มีบทบาทเท่านั้น ห้ามมี hr หรือ div
    expect(
      [...menu.children].every((item) => ['menuitem', 'presentation'].includes(item.getAttribute('role') ?? '')),
    ).toBe(true);
    expect(menu.querySelectorAll('hr')).toHaveLength(0);
  });

  it('should tell screen readers why a security reset is disabled', async () => {
    renderPage();
    await screen.findByRole('grid');

    fireEvent.click(document.getElementById('teacher-row-options-t-1') as HTMLElement);

    const menu = await screen.findByRole('menu');

    expect(within(menu).getByRole('menuitem', { name: 'รีเซ็ต MFA ผู้ใช้รายนี้ยังไม่ได้เปิดใช้งาน MFA' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(within(menu).getByRole('menuitem', { name: 'รีเซ็ต Passkey ผู้ใช้รายนี้ยังไม่มี Passkey' })).toBeInTheDocument();
  });

  it('should read the classroom list to screen readers instead of a tooltip only', async () => {
    hoisted.hookResult = buildHookResult({
      teachers: [{ ...teachers[0], teacherOnClassroom: ['c-1'], classroomNames: ['ปวช.1/1'] }, teachers[1]],
    });

    renderPage();

    const grid = await screen.findByRole('grid');

    expect(await within(grid).findByRole('img', { name: 'ครูประจำชั้น 1 ห้อง: ปวช.1/1' })).toBeInTheDocument();
    expect(within(grid).getByRole('img', { name: 'ยังไม่ได้เลือกเป็นปรึกษา' })).toBeInTheDocument();
  });

  it('should draw a focus outline on grid cells for keyboard users', async () => {
    renderPage();
    await screen.findByRole('grid');

    const injectedCss = [...document.querySelectorAll('style')].map((style) => style.textContent ?? '').join('\n');

    expect(injectedCss).toMatch(/\.MuiDataGrid-cell:focus-visible[^{]*\{[^}]*outline:2px solid/);
  });

  it('should name the delete dialog and the teacher it will delete', async () => {
    hoisted.hookResult = buildHookResult({
      openDialogDelete: true,
      currentTeacher: {
        ...teachers[0],
        user: {
          id: 'u-1',
          username: 'user1',
          role: 'Teacher',
          account: { id: 'a-1', title: 'นาย', firstName: 'สมชาย', lastName: 'ใจดี' },
        },
      },
    });

    renderPage();

    const dialog = await screen.findByRole('dialog', { name: 'ยืนยันการลบข้อมูลครู / บุคลากร' });

    expect(dialog).toHaveTextContent('นายสมชาย ใจดี');
    expect(dialog).not.toHaveTextContent('undefined');
  });

  it('should tell screen readers how many teachers are shown on mobile', async () => {
    hoisted.isMobile = true;
    hoisted.hookResult = buildHookResult({ teachers: [teachers[0]] });

    renderPage();
    await screen.findByText('ชื่อ1 นามสกุล1');

    const statuses = screen.getAllByRole('status').map((status) => status.textContent);
    expect(statuses).toContain('แสดงครู 1 จาก 2 คน');
    expect(statuses).not.toContain('กำลังโหลดครูเพิ่มเติม');
  });

  it('should tell screen readers when the next page is loading on mobile', async () => {
    hoisted.isMobile = true;
    hoisted.hookResult = buildHookResult({ hasNextPage: true, isFetchingNextPage: true });

    renderPage();
    await screen.findByText('ชื่อ1 นามสกุล1');

    expect(screen.getAllByRole('status').map((status) => status.textContent)).toContain('กำลังโหลดครูเพิ่มเติม');
  });

  it('should ask the server for the page the table moves to', async () => {
    hoisted.hookResult = buildHookResult({
      totalCount: 25,
      teachers: Array.from({ length: 10 }, (_, i) => buildTeacher(i + 1)),
    });

    renderPage();
    await screen.findByRole('grid');

    expect(await screen.findByText('1–10 จาก 25')).toBeInTheDocument();
    expect(screen.getByText('แถวต่อหน้า')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'ไปหน้าถัดไป' }));

    expect(hoisted.handlePaginationModelChange).toHaveBeenCalledWith({ page: 1, pageSize: 10 }, expect.anything());
  });

  it('should hand what is typed to the server search', () => {
    hoisted.hookResult = buildHookResult({ handleFilter: hoisted.handleFilter });

    renderPage();

    fireEvent.change(screen.getByRole('textbox', { name: 'ค้นหาครู / บุคลากร' }), { target: { value: 'สมชาย' } });

    expect(hoisted.handleFilter).toHaveBeenCalledTimes(1);
    expect(hoisted.handleFilter).toHaveBeenCalledWith('สมชาย');
  });

  it('should show the counts reported by the server in the header', () => {
    hoisted.hookResult = buildHookResult({ totalCount: 134, activeTeacherCount: 7, classroomAssignedCount: 80 });

    renderPage();

    const header = within(document.getElementById('teacher-list-header') as HTMLElement);

    expect(header.getByText('ทั้งหมด').nextElementSibling).toHaveTextContent('134');
    expect(header.getByText('เปิดใช้งาน').nextElementSibling).toHaveTextContent('7');
    expect(header.getByText('มีห้องที่ปรึกษา').nextElementSibling).toHaveTextContent('80');
  });

  it('should count every teacher in the reset dialog, not only the page shown', async () => {
    hoisted.hookResult = buildHookResult({ openResetLoginDays: true, allTeacherCount: 134 });

    renderPage();

    const dialog = await screen.findByRole('dialog', { name: 'ยืนยันการรีเซตวันเข้าใช้งานทั้งหมด' });

    expect(dialog).toHaveTextContent('ทั้งหมด 134 คน');
  });

  it('should keep the reset available while the count is still loading', async () => {
    hoisted.hookResult = buildHookResult({ allTeacherCount: undefined });

    renderPage();

    const menu = await openToolsMenu();

    expect(within(menu).getByRole('menuitem', { name: 'รีเซ็ตวันเข้าใช้งาน' })).not.toHaveAttribute('aria-disabled');
  });

  it('should withhold the reset when there is no teacher', async () => {
    hoisted.hookResult = buildHookResult({ allTeacherCount: 0 });

    renderPage();

    const menu = await openToolsMenu();

    expect(within(menu).getByRole('menuitem', { name: /^รีเซ็ตวันเข้าใช้งาน/ })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('should withhold export when the search has no result', async () => {
    hoisted.hookResult = buildHookResult({ totalCount: 0 });

    renderPage();

    const menu = await openToolsMenu();

    expect(within(menu).getByRole('menuitem', { name: /^ส่งออกข้อมูลครู/ })).toHaveAttribute('aria-disabled', 'true');
  });

  it('should export every teacher that matches the search, not only the page shown', async () => {
    hoisted.hookResult = buildHookResult({ searchValue: 'สม' });
    hoisted.fetchAllTeachers.mockResolvedValue([buildTeacher(1), buildTeacher(2), buildTeacher(3)]);

    renderPage();

    const menu = await openToolsMenu();

    fireEvent.click(within(menu).getByRole('menuitem', { name: 'ส่งออกข้อมูลครู (.xlsx)' }));

    await waitFor(() => expect(hoisted.fetchAllTeachers).toHaveBeenCalledWith('สม'));
    await waitFor(() => expect(xlsx.writeFile).toHaveBeenCalledTimes(1));
    expect(xlsx.jsonToSheet).toHaveBeenCalledWith([
      {
        ชื่อผู้ใช้: 'user1',
        รหัสครู: '',
        คำนำหน้า: '',
        ชื่อ: 'ชื่อ1',
        นามสกุล: 'นามสกุล1',
        เลขบัตรประชาชน: '',
        วันเกิด: '',
        อีเมล: '',
        เบอร์โทร: '',
        ตำแหน่ง: '',
        วิทยฐานะ: '',
        สถานะ: 'เปิดใช้งาน',
      },
      expect.objectContaining({ ชื่อผู้ใช้: 'user2' }),
      expect.objectContaining({ ชื่อผู้ใช้: 'user3' }),
    ]);
    expect(xlsx.writeFile).toHaveBeenCalledWith(
      { sheets: [] },
      expect.stringMatching(/^teachers_\d{4}-\d{2}-\d{2}\.xlsx$/),
    );
  });
});
