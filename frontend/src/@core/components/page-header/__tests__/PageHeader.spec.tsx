import { render, screen } from '@testing-library/react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import type { ComponentProps, ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { Settings } from '@/@core/context/settingsContext';
import themeOptions from '@/@core/theme/ThemeOptions';
import { DEFAULT_FONT_SCALE } from '@/@core/utils/font-scale';
import PageHeader from '../index';

// Link ของ Next ทำ client-side routing แทนการโหลดหน้าใหม่ mock จึงส่งต่อ props ทุกตัว (id, href, onClick) แล้วกัน default ให้เหมือนของจริง
vi.mock('next/link', () => ({
  default: ({ children, href = '/', onClick, ...rest }: ComponentProps<'a'>) => (
    <a
      href={href}
      {...rest}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
      }}
    >
      {children}
    </a>
  ),
}));

// CustomAvatar ดึง icon barrel เข้ามาทั้งก้อน สเปคนี้ไม่ทดสอบไอคอนจึงหยุด evaluation ของ barrel ด้วย stub เดี่ยว
vi.mock('@/@core/components/icon', () => {
  const stubIcon = () => null;
  return { default: stubIcon, ColorIcon: stubIcon };
});

// สร้าง theme จาก themeOptions ของแอปตรง ๆ เพราะ createAppTheme ดึง nav config ซึ่งพา icon barrel มาด้วย
const specSettings: Settings = {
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

const coreThemeConfig = themeOptions(specSettings);
const partialTheme = createTheme({
  cssVariables: { colorSchemeSelector: 'class' },
  colorSchemes: { light: themeOptions({ ...specSettings, mode: 'light' }) },
  defaultColorScheme: 'light',
  ...coreThemeConfig,
});
const specTheme = createTheme(partialTheme);

const renderHeader = (ui: ReactElement) => render(<ThemeProvider theme={specTheme}>{ui}</ThemeProvider>);

describe('PageHeader', () => {
  it('renders breadcrumb items with href as links and keeps the last item plain text', () => {
    renderHeader(
      <PageHeader
        id='student-header'
        title='ภาพรวมนักเรียน'
        icon={<span />}
        breadcrumb={[
          { label: 'นักเรียน', href: '/apps/student' },
          { label: 'สมชาย ใจดี' },
        ]}
      />,
    );

    expect(screen.getByRole('navigation', { name: 'เส้นทาง' })).toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'นักเรียน' });
    expect(link).toHaveAttribute('href', '/apps/student');
    expect(link).toHaveAttribute('id', 'student-header-breadcrumb-0');
    expect(screen.getByText('สมชาย ใจดี')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'สมชาย ใจดี' })).not.toBeInTheDocument();
  });

  it('does not render a navigation element when breadcrumb is absent', () => {
    renderHeader(<PageHeader title='ภาพรวมนักเรียน' icon={<span />} />);

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('shows the avatar image with its alt when src is given', () => {
    renderHeader(<PageHeader title='ภาพรวมนักเรียน' avatar={{ src: '/student.png', alt: 'รูปนักเรียน' }} />);

    expect(screen.getByRole('img', { name: 'รูปนักเรียน' })).toHaveAttribute('src', '/student.png');
  });

  it('shows the fallback initials when the avatar has no src', () => {
    renderHeader(<PageHeader title='ภาพรวมนักเรียน' avatar={{ src: null, alt: 'รูปนักเรียน', fallback: 'สช' }} />);

    expect(screen.getByText('สช')).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: 'รูปนักเรียน' })).not.toBeInTheDocument();
  });

  it('renders the status chip next to the title with the header id suffix', () => {
    renderHeader(
      <PageHeader
        id='student-header'
        title='ภาพรวมนักเรียน'
        icon={<span />}
        chip={{ label: 'กำลังศึกษา', color: 'success' }}
      />,
    );

    expect(screen.getByText('กำลังศึกษา')).toBeInTheDocument();
    expect(screen.getByText('กำลังศึกษา').closest('.MuiChip-root')).toHaveAttribute('id', 'student-header-status');
  });

  it('keeps the plain title and icon usage rendering a single h1', () => {
    renderHeader(<PageHeader id='student-header' title='ภาพรวมนักเรียน' icon={<span />} />);

    expect(screen.getByRole('heading', { level: 1, name: 'ภาพรวมนักเรียน' })).toHaveAttribute(
      'id',
      'student-header-title',
    );
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('hides facts and stat values while loading, then shows them', () => {
    const header = (isLoading: boolean) => (
      <ThemeProvider theme={specTheme}>
        <PageHeader
          title='รายชื่อนักเรียน'
          icon={null}
          isLoading={isLoading}
          facts={['12 คน']}
          stats={[{ label: 'ทั้งหมด', value: 34, icon: null, color: 'primary' }]}
        />
      </ThemeProvider>
    );
    const { rerender } = render(header(true));

    expect(screen.getByText('ทั้งหมด')).toBeInTheDocument();
    expect(screen.queryByText('12 คน')).not.toBeInTheDocument();
    expect(screen.queryByText('34')).not.toBeInTheDocument();

    rerender(header(false));

    expect(screen.getByText('12 คน')).toBeInTheDocument();
    expect(screen.getByText('34')).toBeInTheDocument();
  });
});
