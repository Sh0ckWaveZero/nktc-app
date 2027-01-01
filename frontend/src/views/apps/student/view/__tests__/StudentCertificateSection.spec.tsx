import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { toast } from 'react-toastify';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ThemeComponent from '@/@core/theme/ThemeComponent';
import type { Settings } from '@/@core/context/settingsContext';
import { DEFAULT_FONT_SCALE } from '@/@core/utils/font-scale';
import useGetPDF from '@/hooks/useGetPDF';
import generateCertificatePdf from '@/utils/generateCertificatePdf';
import StudentCertificateSection from '../components/StudentCertificateSection';

vi.mock('@/hooks/useGetPDF', () => ({ default: vi.fn() }));
vi.mock('@/utils/generateCertificatePdf', () => ({ default: vi.fn() }));
vi.mock('react-toastify', () => ({ toast: { error: vi.fn() } }));

const account = { title: 'นาย', firstName: 'ทดสอบ', lastName: 'ใจดี' };
const trophyOverview = { goodScore: 15, badScore: 5, totalTrophy: 2, netScore: 10 };
const CERTIFICATE_FILE_NAME = 'เกียรติบัตรความประพฤติดี_นายทดสอบ_ใจดี.pdf';
const DIALOG_TITLE = 'เกียรติบัตรความประพฤติดี';
const DOWNLOAD_BUTTON_NAME = 'ดาวน์โหลดเกียรติบัตร';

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

const renderSection = () =>
  render(<StudentCertificateSection account={account} trophyOverview={trophyOverview} />, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ThemeComponent settings={settings}>{children}</ThemeComponent>
    ),
  });

describe('StudentCertificateSection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useGetPDF).mockReturnValue({ PDF: new ArrayBuffer(8), isLoading: false, error: null });
    vi.mocked(generateCertificatePdf).mockResolvedValue(new Uint8Array([1, 2, 3]));
    URL.createObjectURL = vi.fn(() => 'blob:cert');
    URL.revokeObjectURL = vi.fn();
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1024 });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('opens the preview dialog after generating the certificate on desktop and revokes the URL on close', async () => {
    renderSection();

    expect(screen.getByText(`คะแนนความประพฤติดี ${trophyOverview.netScore} คะแนน`)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: DOWNLOAD_BUTTON_NAME })).not.toBeDisabled();
    expect(screen.queryByText('โหลดเกียรติบัตรไม่สำเร็จ')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: DOWNLOAD_BUTTON_NAME }));

    expect(await screen.findByRole('heading', { name: DIALOG_TITLE })).toBeInTheDocument();
    expect(URL.createObjectURL).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'ปิด' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'ปิด' }));

    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:cert');
  });

  it('downloads the certificate directly on mobile without opening the dialog and revokes the URL after the click', async () => {
    vi.useFakeTimers();
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 375 });
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    renderSection();

    fireEvent.click(screen.getByRole('button', { name: DOWNLOAD_BUTTON_NAME }));
    await act(async () => {});

    expect(clickSpy).toHaveBeenCalledTimes(1);
    const anchor = clickSpy.mock.instances[0] as HTMLAnchorElement;
    expect(anchor.getAttribute('download')).toBe(CERTIFICATE_FILE_NAME);
    expect(screen.queryByRole('heading', { name: DIALOG_TITLE })).not.toBeInTheDocument();
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();

    act(() => {
      vi.runAllTimers();
    });

    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:cert');
  });

  it('disables the download button while the certificate file is loading', () => {
    vi.mocked(useGetPDF).mockReturnValue({ PDF: new ArrayBuffer(8), isLoading: true, error: null });
    renderSection();

    expect(screen.getByRole('button', { name: DOWNLOAD_BUTTON_NAME })).toBeDisabled();
  });

  it('disables the download button when the certificate file is missing', () => {
    vi.mocked(useGetPDF).mockReturnValue({ PDF: null, isLoading: false, error: new Error('not found') });
    renderSection();

    expect(screen.getByRole('button', { name: DOWNLOAD_BUTTON_NAME })).toBeDisabled();
    expect(screen.getByText('โหลดเกียรติบัตรไม่สำเร็จ')).toBeInTheDocument();
    expect(
      screen.queryByText('นักเรียนมีสิทธิ์รับเกียรติบัตรความประพฤติดี ปีการศึกษา', { exact: false }),
    ).not.toBeInTheDocument();
  });

  it('shows an error toast and keeps the dialog closed when generating the certificate fails', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(generateCertificatePdf).mockRejectedValue(new Error('boom'));
    renderSection();

    fireEvent.click(screen.getByRole('button', { name: DOWNLOAD_BUTTON_NAME }));
    await act(async () => {});

    expect(toast.error).toHaveBeenCalledWith('ดาวน์โหลดเกียรติบัตรไม่สำเร็จ');
    expect(consoleErrorSpy).toHaveBeenCalled();
    expect(screen.queryByRole('heading', { name: DIALOG_TITLE })).not.toBeInTheDocument();
    consoleErrorSpy.mockRestore();
  });
});
