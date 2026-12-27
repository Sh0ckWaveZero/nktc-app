import { act, render, screen, within } from '@testing-library/react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import type { ReactElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Settings } from '@/@core/context/settingsContext';
import themeOptions from '@/@core/theme/ThemeOptions';
import { DEFAULT_FONT_SCALE } from '@/@core/utils/font-scale';
import { DetailFields, DetailLayout, DetailSection } from '../index';
import type { DetailNavGroup } from '../types';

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

// happy-dom มี IntersectionObserver ให้แต่ไม่ยิง callback เอง จึงเปลี่ยนเป็นตัวปลอมที่เราสั่งยิงเพื่อคุม activeId
interface FakeObserverEntry {
  isIntersecting: boolean;
  target: Element;
}

type FakeObserverCallback = (entries: FakeObserverEntry[]) => void;

class FakeIntersectionObserver {
  static instances: FakeIntersectionObserver[] = [];
  private callback: FakeObserverCallback;
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  constructor(callback: FakeObserverCallback) {
    this.callback = callback;
    FakeIntersectionObserver.instances.push(this);
  }
  trigger(entries: FakeObserverEntry[]): void {
    this.callback(entries);
  }
}

const GROUPS: DetailNavGroup[] = [
  {
    label: 'ข้อมูลผู้เรียน',
    items: [
      { id: 'personal', label: 'ข้อมูลส่วนตัว', icon: <span /> },
      { id: 'address', label: 'ที่อยู่', icon: <span /> },
    ],
  },
  {
    label: 'ผลการศึกษา',
    items: [{ id: 'grades', label: 'ผลการเรียน', icon: <span /> }],
  },
];

const NEW_GROUPS: DetailNavGroup[] = [
  {
    label: 'พฤติกรรม',
    items: [
      { id: 'conduct', label: 'บันทึกพฤติกรรม', icon: <span /> },
      { id: 'certificates', label: 'วุฒิบัตร', icon: <span /> },
    ],
  },
];

const renderDetail = (ui: ReactElement) => render(<ThemeProvider theme={specTheme}>{ui}</ThemeProvider>);

const renderLayout = () =>
  renderDetail(
    <DetailLayout id='student-detail' ariaLabel='ส่วนของหน้า' groups={GROUPS}>
      <DetailSection id='personal' icon={<span />} title='ข้อมูลส่วนตัว'>
        เนื้อหาข้อมูลส่วนตัว
      </DetailSection>
      <DetailSection id='address' icon={<span />} title='ที่อยู่'>
        เนื้อหาที่อยู่
      </DetailSection>
      <DetailSection id='grades' icon={<span />} title='ผลการเรียน'>
        เนื้อหาผลการเรียน
      </DetailSection>
    </DetailLayout>,
  );

const currentLinks = () => screen.getAllByRole('link').filter((link) => link.getAttribute('aria-current') === 'true');

describe('detail-page', () => {
  afterEach(() => {
    FakeIntersectionObserver.instances = [];
    vi.unstubAllGlobals();
  });

  it('renders the section navigation with group labels and one link per item', () => {
    renderLayout();

    const nav = screen.getByRole('navigation', { name: 'ส่วนของหน้า' });
    expect(nav).toHaveAttribute('id', 'student-detail-nav');
    expect(within(nav).getByText('ข้อมูลผู้เรียน')).toBeInTheDocument();
    expect(within(nav).getByText('ผลการศึกษา')).toBeInTheDocument();

    expect(screen.getAllByRole('link')).toHaveLength(3);
    const personalLink = screen.getByRole('link', { name: 'ข้อมูลส่วนตัว' });
    expect(personalLink).toHaveAttribute('href', '#personal');
    expect(personalLink).toHaveAttribute('id', 'student-detail-nav-link-personal');
    expect(screen.getByRole('link', { name: 'ที่อยู่' })).toHaveAttribute('href', '#address');
    expect(screen.getByRole('link', { name: 'ผลการเรียน' })).toHaveAttribute('href', '#grades');
  });

  it('marks exactly one link as current on first render', () => {
    renderLayout();

    expect(currentLinks()).toHaveLength(1);
    expect(currentLinks()[0]?.textContent).toContain('ข้อมูลส่วนตัว');
  });

  it('moves aria-current to the section that reports as intersecting', () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    renderLayout();

    expect(FakeIntersectionObserver.instances).toHaveLength(1);
    const instance = FakeIntersectionObserver.instances[0];
    if (!(instance instanceof FakeIntersectionObserver)) {
      throw new Error('IntersectionObserver ไม่ถูกสร้าง');
    }
    expect(instance.observe).toHaveBeenCalledWith(document.getElementById('personal'));
    expect(instance.observe).toHaveBeenCalledWith(document.getElementById('address'));
    expect(instance.observe).toHaveBeenCalledWith(document.getElementById('grades'));

    const addressSection = document.getElementById('address');
    if (!addressSection) {
      throw new Error('ไม่พบ section ที่อยู่');
    }
    act(() => {
      instance.trigger([{ isIntersecting: true, target: addressSection }]);
    });

    expect(screen.getByRole('link', { name: 'ที่อยู่' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('link', { name: 'ข้อมูลส่วนตัว' })).not.toHaveAttribute('aria-current');
    expect(currentLinks()).toHaveLength(1);
  });

  it('falls back to the first item when IntersectionObserver is unavailable', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    renderLayout();

    expect(screen.getByRole('link', { name: 'ข้อมูลส่วนตัว' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('link', { name: 'ที่อยู่' })).not.toHaveAttribute('aria-current');
    expect(currentLinks()).toHaveLength(1);
  });

  it('falls back to the new first item when ids change and the active one is gone', () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    const view = renderDetail(
      <DetailLayout id='student-detail' ariaLabel='ส่วนของหน้า' groups={GROUPS}>
        <DetailSection id='personal' icon={<span />} title='ข้อมูลส่วนตัว'>
          เนื้อหาข้อมูลส่วนตัว
        </DetailSection>
        <DetailSection id='address' icon={<span />} title='ที่อยู่'>
          เนื้อหาที่อยู่
        </DetailSection>
        <DetailSection id='grades' icon={<span />} title='ผลการเรียน'>
          เนื้อหาผลการเรียน
        </DetailSection>
      </DetailLayout>,
    );
    const instance = FakeIntersectionObserver.instances[0];
    if (!(instance instanceof FakeIntersectionObserver)) {
      throw new Error('IntersectionObserver ไม่ถูกสร้าง');
    }
    const gradesSection = document.getElementById('grades');
    if (!gradesSection) {
      throw new Error('ไม่พบ section ผลการเรียน');
    }
    act(() => {
      instance.trigger([{ isIntersecting: true, target: gradesSection }]);
    });
    expect(screen.getByRole('link', { name: 'ผลการเรียน' })).toHaveAttribute('aria-current', 'true');

    view.rerender(
      <ThemeProvider theme={specTheme}>
        <DetailLayout id='student-detail' ariaLabel='ส่วนของหน้า' groups={NEW_GROUPS}>
          <DetailSection id='conduct' icon={<span />} title='บันทึกพฤติกรรม'>
            เนื้อหาบันทึกพฤติกรรม
          </DetailSection>
          <DetailSection id='certificates' icon={<span />} title='วุฒิบัตร'>
            เนื้อหาวุฒิบัตร
          </DetailSection>
        </DetailLayout>
      </ThemeProvider>,
    );

    expect(screen.queryByRole('link', { name: 'ผลการเรียน' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'บันทึกพฤติกรรม' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('link', { name: 'วุฒิบัตร' })).not.toHaveAttribute('aria-current');
    expect(currentLinks()).toHaveLength(1);
  });

  it('keeps the first item by nav order active when one callback reports several intersecting entries', () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    renderLayout();
    const instance = FakeIntersectionObserver.instances[0];
    if (!(instance instanceof FakeIntersectionObserver)) {
      throw new Error('IntersectionObserver ไม่ถูกสร้าง');
    }
    const addressSection = document.getElementById('address');
    const gradesSection = document.getElementById('grades');
    if (!addressSection || !gradesSection) {
      throw new Error('ไม่พบ section ที่ต้องการ');
    }

    act(() => {
      instance.trigger([
        { isIntersecting: true, target: gradesSection },
        { isIntersecting: true, target: addressSection },
      ]);
    });

    expect(screen.getByRole('link', { name: 'ที่อยู่' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('link', { name: 'ผลการเรียน' })).not.toHaveAttribute('aria-current');
    expect(currentLinks()).toHaveLength(1);
  });

  it('disconnects the observer on unmount', () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    const view = renderLayout();
    const instance = FakeIntersectionObserver.instances[0];
    if (!(instance instanceof FakeIntersectionObserver)) {
      throw new Error('IntersectionObserver ไม่ถูกสร้าง');
    }

    expect(instance.disconnect).not.toHaveBeenCalled();
    view.unmount();
    expect(instance.disconnect).toHaveBeenCalledTimes(1);
  });

  it('scrolls the overflowing horizontal row to the active link when activeId changes', () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    const view = renderLayout();
    const instance = FakeIntersectionObserver.instances[0];
    if (!(instance instanceof FakeIntersectionObserver)) {
      throw new Error('IntersectionObserver ไม่ถูกสร้าง');
    }
    const nav = screen.getByRole('navigation', { name: 'ส่วนของหน้า' });
    const row = nav.firstElementChild;
    if (!(row instanceof HTMLElement)) {
      throw new Error('ไม่พบแถวนำทางแนวนอน');
    }
    Object.defineProperty(row, 'scrollWidth', { configurable: true, value: 600 });
    Object.defineProperty(row, 'clientWidth', { configurable: true, value: 320 });
    const scrollToSpy = vi.fn();
    Object.defineProperty(row, 'scrollTo', { configurable: true, value: scrollToSpy });

    const addressSection = document.getElementById('address');
    if (!addressSection) {
      throw new Error('ไม่พบ section ที่อยู่');
    }
    act(() => {
      instance.trigger([{ isIntersecting: true, target: addressSection }]);
    });

    expect(scrollToSpy).toHaveBeenCalledTimes(1);
    const options = scrollToSpy.mock.calls[0]?.[0] as { left?: number; behavior?: string };
    expect(typeof options.left).toBe('number');
    expect(options.behavior).toBe('smooth');
    view.unmount();
  });

  it('does not scroll the row when it does not overflow', () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    const view = renderLayout();
    const instance = FakeIntersectionObserver.instances[0];
    if (!(instance instanceof FakeIntersectionObserver)) {
      throw new Error('IntersectionObserver ไม่ถูกสร้าง');
    }
    const nav = screen.getByRole('navigation', { name: 'ส่วนของหน้า' });
    const row = nav.firstElementChild;
    if (!(row instanceof HTMLElement)) {
      throw new Error('ไม่พบแถวนำทางแนวนอน');
    }
    Object.defineProperty(row, 'scrollWidth', { configurable: true, value: 320 });
    Object.defineProperty(row, 'clientWidth', { configurable: true, value: 320 });
    const scrollToSpy = vi.fn();
    Object.defineProperty(row, 'scrollTo', { configurable: true, value: scrollToSpy });

    const addressSection = document.getElementById('address');
    if (!addressSection) {
      throw new Error('ไม่พบ section ที่อยู่');
    }
    act(() => {
      instance.trigger([{ isIntersecting: true, target: addressSection }]);
    });

    expect(scrollToSpy).not.toHaveBeenCalled();
    view.unmount();
  });

  it('renders DetailSection as a named region with heading, description and body', () => {
    renderDetail(
      <DetailSection id='personal' icon={<span />} title='ข้อมูลส่วนตัว' description='ข้อมูลพื้นฐานของนักเรียน'>
        เนื้อหาภายใน
      </DetailSection>,
    );

    const region = screen.getByRole('region', { name: 'ข้อมูลส่วนตัว' });
    expect(region).toHaveAttribute('id', 'personal');
    expect(within(region).getByRole('heading', { level: 2, name: 'ข้อมูลส่วนตัว' })).toBeInTheDocument();
    expect(within(region).getByText('ข้อมูลพื้นฐานของนักเรียน')).toBeInTheDocument();
    expect(within(region).getByText('เนื้อหาภายใน')).toBeInTheDocument();
    expect(within(region).queryByText('แก้ไขข้อมูล')).not.toBeInTheDocument();
  });

  it('renders the footer actions only when actions are given', () => {
    renderDetail(
      <DetailSection
        id='personal'
        icon={<span />}
        title='ข้อมูลส่วนตัว'
        actions={
          <button type='button' id='personal-edit'>
            แก้ไขข้อมูล
          </button>
        }
      >
        เนื้อหาภายใน
      </DetailSection>,
    );

    const region = screen.getByRole('region', { name: 'ข้อมูลส่วนตัว' });
    expect(within(region).getByRole('button', { name: 'แก้ไขข้อมูล' })).toBeInTheDocument();
  });

  it('renders DetailFields as one dt/dd pair per item', () => {
    renderDetail(
      <DetailFields
        items={[
          { label: 'รหัสนักเรียน', value: '63001' },
          { label: 'ชื่อ-สกุล', value: 'สมชาย ใจดี' },
          { label: 'ที่อยู่', value: '112 ถนนทดสอบ', fullWidth: true },
        ]}
      />,
    );

    expect(screen.getAllByRole('term')).toHaveLength(3);
    expect(screen.getAllByRole('definition')).toHaveLength(3);
    expect(screen.getByText('112 ถนนทดสอบ')).toBeInTheDocument();
  });
});
