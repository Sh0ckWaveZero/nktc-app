import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildAbilityFor } from '@/configs/acl';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import BrandingSettingsPage from '../BrandingSettingsPage';
import { LOGIN_BACKGROUNDS } from '@/views/pages/auth/components/login-backgrounds';
import { BRANDING_PRESETS } from '../branding-backgrounds';
import { DEFAULT_BRANDING, type SystemSettingsData } from '@/hooks/queries/useSystemSettings';

const { testState } = vi.hoisted(() => ({
  testState: {
    settings: null as SystemSettingsData | null,
    httpPut: vi.fn().mockResolvedValue({ data: { success: true } }),
    updateBranding: vi.fn((payload: unknown) => testState.httpPut('/api/system-settings/branding', payload)),
  },
}));

vi.mock('@/hooks/queries/useSystemSettings', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/hooks/queries/useSystemSettings')>();
  return {
    ...actual,
    useSystemSettings: () => ({
      settings: testState.settings,
      updateBranding: testState.updateBranding,
      isUpdatingBranding: false,
    }),
  };
});
vi.mock('@/@core/utils/http', () => ({ default: { put: testState.httpPut } }));

vi.mock('@/@core/components/page-header/page-summary-bar', () => ({
  default: ({ screenReaderTitle, actions }: { screenReaderTitle?: string; actions: React.ReactNode }) => (
    <header>
      {screenReaderTitle && <h1>{screenReaderTitle}</h1>}
      {actions}
    </header>
  ),
}));
vi.mock('@/@core/components/icon', () => ({ default: () => null }));
vi.mock('@/views/pages/auth/components/login-artwork', () => ({ default: () => null }));

const initialBranding = {
  ...DEFAULT_BRANDING,
  logoLight: 'data:image/png;base64,existing-logo',
  backgrounds: [...DEFAULT_BRANDING.backgrounds],
};
const settings = {
  collegeAcronym: 'NKTC',
  collegeName: 'วิทยาลัยตัวอย่าง',
  collegeNameEn: 'Example College',
  securityEmail: 'security@example.ac.th',
  branding: initialBranding,
} satisfies SystemSettingsData;

describe('BrandingSettingsPage', () => {
  beforeEach(() => {
    testState.settings = settings;
    testState.httpPut.mockReset().mockResolvedValue({ data: { success: true } });
    testState.updateBranding.mockClear();
  });

  it('keeps font controls and preview samples out of Branding', () => {
    render(
      <AbilityContext value={buildAbilityFor('Admin', 'all')}>
        <BrandingSettingsPage />
      </AbilityContext>,
    );

    expect(screen.queryByRole('combobox', { name: /แบบอักษร|ฟอนต์ระบบ/ })).not.toBeInTheDocument();
    expect(screen.queryByText('แบบอักษรภาษาไทย')).not.toBeInTheDocument();
    expect(screen.queryByText('เรียนรู้ เติบโต และก้าวไปด้วยกัน')).not.toBeInTheDocument();
    expect(document.getElementById('nktc-brand-preview-font')).toBeNull();
  });

  it('publishes the edited draft branding payload', async () => {
    render(
      <AbilityContext value={buildAbilityFor('Admin', 'all')}>
        <BrandingSettingsPage />
      </AbilityContext>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'เผยแพร่การเปลี่ยนแปลง' }));

    await waitFor(() => expect(testState.httpPut).toHaveBeenCalledTimes(1));
    expect(testState.httpPut).toHaveBeenCalledWith('/api/system-settings/branding', initialBranding);
  });

  it('resets the draft to defaults before publishing', async () => {
    render(
      <AbilityContext value={buildAbilityFor('Admin', 'all')}>
        <BrandingSettingsPage />
      </AbilityContext>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'คืนค่าเริ่มต้น' }));
    fireEvent.click(screen.getByRole('button', { name: 'เผยแพร่การเปลี่ยนแปลง' }));

    await waitFor(() => expect(testState.httpPut).toHaveBeenCalledTimes(1));
    expect(testState.httpPut).toHaveBeenCalledWith('/api/system-settings/branding', {
      logoLight: null,
      logoDark: null,
      background: initialBranding.background,
      backgrounds: initialBranding.backgrounds,
      opacity: 0.23,
      position: 'center',
      fit: 'cover',
      fontFamily: initialBranding.fontFamily,
    });
  });

  it('exposes labelled controls, selectable background buttons, and an associated preview panel', async () => {
    render(
      <AbilityContext value={buildAbilityFor('Admin', 'all')}>
        <BrandingSettingsPage />
      </AbilityContext>,
    );
    expect(screen.getByRole('slider', { name: /ความเข้มภาพพื้นหลัง/ })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'ตำแหน่ง' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'การจัดวาง' })).toBeInTheDocument();
    expect(
      screen
        .getAllByRole('button', { name: /เลือกพื้นหลัง/ })
        .some((button) => button.getAttribute('aria-pressed') === 'true'),
    ).toBe(true);
    expect(screen.getByRole('tab', { name: 'Desktop' })).toHaveAttribute('aria-controls', 'branding-preview-panel');
    expect(screen.getByRole('tabpanel', { name: 'Desktop' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'เลือกไฟล์โลโก้สำหรับพื้นสว่าง' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'เพิ่มภาพพื้นหลัง' })).toBeInTheDocument();
  });

  it('ให้เลือกพื้นหลังเคลื่อนไหวได้ทุกแบบ และทุกแบบมีภาพวาดจริง', () => {
    render(
      <AbilityContext value={buildAbilityFor('Admin', 'all')}>
        <BrandingSettingsPage />
      </AbilityContext>,
    );
    const group = within(screen.getByRole('group', { name: 'พื้นหลังเคลื่อนไหว' }));
    const animated = BRANDING_PRESETS.filter((preset) => !preset.src && preset.id !== 'minimal');

    expect(animated).toHaveLength(8);
    expect(animated.map(({ id }) => id).toSorted()).toEqual(Object.keys(LOGIN_BACKGROUNDS).toSorted());
    for (const { name } of animated) {
      fireEvent.click(group.getByRole('button', { name: `เลือกพื้นหลัง ${name}` }));
      expect(screen.getByRole('status')).toHaveTextContent(`เลือกอยู่: ${name}`);
    }
    expect(screen.getByRole('combobox', { name: 'ตำแหน่ง' })).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'เลือกพื้นหลัง Learning' }));
    expect(screen.getByRole('combobox', { name: 'ตำแหน่ง' })).not.toHaveAttribute('aria-disabled', 'true');
  });

  it('shows all department artwork as selectable previews', async () => {
    render(
      <AbilityContext value={buildAbilityFor('Admin', 'all')}>
        <BrandingSettingsPage />
      </AbilityContext>,
    );
    await waitFor(() => expect(screen.queryByText('กำลังโหลดฟอนต์ตัวอย่าง…')).not.toBeInTheDocument());

    const departments = [
      'เทคโนโลยีสารสนเทศ',
      'การตลาด',
      'การบัญชี',
      'คอมพิวเตอร์ธุรกิจ',
      'ช่างกลโรงงาน',
      'ช่างก่อสร้าง',
      'ช่างเชื่อมโลหะ',
      'ช่างไฟฟ้ากำลัง',
      'ช่างยนต์',
      'ช่างอิเล็กทรอนิกส์',
      'ภาษาต่างประเทศธุรกิจ',
      'โลจิสติกส์',
      'สถาปัตยกรรม',
    ];
    for (const department of departments) {
      expect(screen.getByRole('button', { name: `เลือกพื้นหลัง ${department}` })).toBeInTheDocument();
    }
    const lazyArtwork = Array.from(document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]')).filter((image) =>
      image.getAttribute('src')?.includes('/images/pages/departments/'),
    );
    expect(lazyArtwork).toHaveLength(13);
    fireEvent.click(screen.getByRole('button', { name: 'เลือกพื้นหลัง ช่างยนต์' }));
    expect(screen.getByRole('button', { name: 'เลือกพื้นหลัง ช่างยนต์' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('เลือกอยู่: ช่างยนต์');
  });
});
