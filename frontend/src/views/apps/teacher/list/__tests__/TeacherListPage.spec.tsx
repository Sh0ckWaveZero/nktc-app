import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
  isMobile: false,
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
  useImportTeachers: () => ({ mutate: vi.fn(), isPending: false }),
  useResetMfaForAdmin: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useResetPasskeyForAdmin: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

// เก็บ prop ของ Link ไว้ตรวจว่าแถวไม่ prefetch ตอนอยู่ในจอ ส่วน prop อื่นส่งต่อให้ <a> เหมือน Link จริง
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
vi.mock('@iconify/react', () => ({ Icon: ({ icon }: { icon: string }) => <span data-icon={icon} /> }));

// dialog จริงโหลดแบบ lazy ผ่าน import() เดียวกัน จึงใช้ stub เพื่อให้รู้ว่า chunk ถูกโหลดและ render แล้ว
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

// หน้าใช้ธีมของแอป (palette.other ที่ avatar ต้องใช้ ธีม default ของ MUI ไม่มี)
const settings: Settings = {
  themeColor: 'primary',
  mode: 'light',
  direction: 'ltr',
  appBarBlur: false,
  navCollapsed: false,
  contentWidth: 'boxed',
  verticalNavToggleType: 'accordion',
  fontScale: DEFAULT_FONT_SCALE,
  skin: 'default',
};

const renderPage = () =>
  render(<TeacherListPage />, {
    wrapper: ({ children }: { children: ReactNode }) => <ThemeComponent settings={settings}>{children}</ThemeComponent>,
  });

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
  isSubmittingClassroom: false,
  isLoadingTeachers: false,
  isLoadError: false,
  displayedTeachers: [],
  isResettingLoginDays: false,
  isAdmin: true,
  defaultValue: [],
  setPageSize: noop,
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
    hoisted.hookResult = buildHookResult();
  });

  afterEach(() => {
    // ถอด component ออกก่อนเปลี่ยน state ร่วม ไม่งั้นหน้าที่ยัง mount อยู่จะ re-render นอก act()
    cleanup();
  });

  it('should render one link per row and not prefetch it on viewport', async () => {
    renderPage();

    const grid = await screen.findByRole('grid');
    expect(await within(grid).findByText('@user1')).toBeInTheDocument();
    expect(within(grid).getByText('ชื่อ2 นามสกุล2')).toBeInTheDocument();

    const links = within(grid).getAllByRole('link');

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

  it('should defer rendering only for mobile cards after the first page', async () => {
    hoisted.isMobile = true;
    hoisted.hookResult = buildHookResult({
      displayedTeachers: Array.from({ length: 12 }, (_, i) => buildTeacher(i + 1)),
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

  it('should give every icon-only control an accessible name', () => {
    renderPage();

    expect(screen.getByRole('button', { name: 'ดาวน์โหลด Template' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'รีเซตวันเข้าใช้งานของครูทั้งหมด' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'นำเข้าข้อมูล (.xlsx)' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Export ข้อมูล (.xlsx)' })).toBeInTheDocument();
    expect(screen.getByLabelText('เลือกไฟล์ Excel สำหรับนำเข้าข้อมูลครู')).toHaveAttribute('type', 'file');
    expect(screen.getByRole('textbox', { name: 'ค้นหาครู / บุคลากร' })).toBeInTheDocument();
  });

  it('should render the page title as the only level 1 heading and name the grid after it', async () => {
    renderPage();

    const headings = screen.getAllByRole('heading', { level: 1 });

    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent('ครู / บุคลากร');
    // ชื่อของตารางมาจากหัวข้อ ซึ่งมีจำนวนครูต่อท้ายด้วย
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
    expect([...menu.children].every((item) => item.getAttribute('role') === 'menuitem')).toBe(true);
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
    hoisted.hookResult = buildHookResult({ displayedTeachers: [teachers[0]] });

    renderPage();
    await screen.findByText('ชื่อ1 นามสกุล1');

    expect(screen.getAllByRole('status').map((status) => status.textContent)).toContain('แสดงครู 1 จาก 2 คน');
  });
});
