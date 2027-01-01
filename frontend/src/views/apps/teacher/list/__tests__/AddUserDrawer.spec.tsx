import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import type { ChangeEvent, ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { appTheme } from '@/@core/theme/__tests__/fixtures';
import AddTeacherDrawer from '../AddUserDrawer';
import type { AddTeacherInfo } from '../utils/teacherUtils';

const MOCK_AVATAR_DATA_URL = 'data:image/webp;base64,dGVzdA==';

vi.mock('@/hooks/useImageCompression', () => ({
  default: (onComplete?: (dataUrl: string) => void) => ({
    imageCompressed: '',
    isCompressing: false,
    handleInputImageChange: (event: ChangeEvent<HTMLInputElement>) => {
      if (event.target.files?.length) {
        onComplete?.(MOCK_AVATAR_DATA_URL);
      }
    },
  }),
}));

vi.mock('@/hooks/useImageQuery', () => ({
  default: (url: string) => ({
    isLoading: false,
    image: url || null,
    error: null,
  }),
}));

const renderDrawer = (
  overrides: {
    data?: { username?: string }[];
    onSubmitForm?: (data: AddTeacherInfo) => void;
    toggle?: () => void;
  } = {},
) => {
  const onSubmitForm = overrides.onSubmitForm ?? vi.fn<(data: AddTeacherInfo) => void>();
  const toggle = overrides.toggle ?? vi.fn<() => void>();
  const result = render(
    <AddTeacherDrawer
      open
      toggle={toggle}
      data={overrides.data ?? [{ username: 'nk001' }]}
      onSubmitForm={onSubmitForm}
    />,
    {
      wrapper: ({ children }: { children: ReactNode }) => <ThemeProvider theme={appTheme}>{children}</ThemeProvider>,
    },
  );
  return { ...result, onSubmitForm, toggle };
};

describe('AddTeacherDrawer', () => {
  it('renders grouped sections and required markers matching the edit dialog', () => {
    renderDrawer();

    expect(screen.getByRole('dialog', { name: 'เพิ่มครู/อาจารย์' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'ข้อมูลบัญชีเข้าสู่ระบบ' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'ข้อมูลเพิ่มเติม' })).toBeInTheDocument();
    expect(screen.getByLabelText(/^ชื่อ(\s|\*|$)/)).toBeRequired();
    expect(screen.getByLabelText(/^นามสกุล/)).toBeRequired();
    expect(screen.getByLabelText(/^ชื่อผู้ใช้งาน/)).toBeRequired();
    expect(screen.getByLabelText(/^รหัสผ่าน/)).toBeRequired();
    expect(screen.getByLabelText('เลขที่บัตรประจำตัวประชาชน')).not.toBeRequired();
  });

  it('rejects non-English characters in username immediately while typing', async () => {
    renderDrawer();

    fireEvent.change(screen.getByLabelText(/^ชื่อผู้ใช้งาน/), { target: { value: 'หกหฟ' } });

    expect(await screen.findByText('กรุณากรอกเฉพาะภาษาอังกฤษและตัวเลขเท่านั้น')).toBeInTheDocument();
  });

  it('rejects duplicate usernames with a Thai validation message', async () => {
    const { onSubmitForm } = renderDrawer({ data: [{ username: 'nk001' }] });

    fireEvent.change(screen.getByLabelText(/^ชื่อ(\s|\*|$)/), { target: { value: 'สมชาย' } });
    fireEvent.change(screen.getByLabelText(/^นามสกุล/), { target: { value: 'ใจดี' } });
    fireEvent.change(screen.getByLabelText(/^ชื่อผู้ใช้งาน/), { target: { value: 'nk001' } });
    fireEvent.change(screen.getByLabelText(/^รหัสผ่าน/), { target: { value: 'Password123!' } });

    expect(await screen.findByText('ชื่อผู้ใช้งานนี้มีอยู่แล้ว')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'เพิ่มครู/อาจารย์' })).toBeDisabled();
    expect(onSubmitForm).not.toHaveBeenCalled();
  });

  it('submits valid teacher data as combined fullName and closes the dialog', async () => {
    const { onSubmitForm, toggle } = renderDrawer({ data: [{ username: 'nk001' }] });

    fireEvent.change(screen.getByLabelText(/^ชื่อ(\s|\*|$)/), { target: { value: 'สมหญิง' } });
    fireEvent.change(screen.getByLabelText(/^นามสกุล/), { target: { value: 'รักเรียน' } });
    fireEvent.change(screen.getByLabelText(/^ชื่อผู้ใช้งาน/), { target: { value: 'nk002' } });
    fireEvent.change(screen.getByLabelText(/^รหัสผ่าน/), { target: { value: 'Password123!' } });
    await waitFor(() => expect(screen.getByRole('button', { name: 'เพิ่มครู/อาจารย์' })).toBeEnabled());
    fireEvent.click(screen.getByRole('button', { name: 'เพิ่มครู/อาจารย์' }));

    await waitFor(() => {
      expect(onSubmitForm).toHaveBeenCalledWith({
        fullName: 'สมหญิง รักเรียน',
        username: 'nk002',
        password: 'Password123!',
        idCard: '',
        birthDate: null,
        jobTitle: '',
      });
    });
    expect(toggle).toHaveBeenCalledTimes(1);
  });

  it('includes uploaded avatar in payload and omits it after removing', async () => {
    const { onSubmitForm } = renderDrawer({ data: [{ username: 'nk001' }] });
    const fileInput = screen.getByLabelText('อัปโหลดรูป', { selector: 'input[type="file"]' });

    fireEvent.change(fileInput, {
      target: { files: [new File(['img'], 'avatar.png', { type: 'image/png' })] },
    });
    expect(await screen.findByRole('button', { name: 'ลบรูป' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'รูปโปรไฟล์ครู' })).toHaveAttribute('src', MOCK_AVATAR_DATA_URL);

    fireEvent.change(screen.getByLabelText(/^ชื่อ(\s|\*|$)/), { target: { value: 'สมหญิง' } });
    fireEvent.change(screen.getByLabelText(/^นามสกุล/), { target: { value: 'รักเรียน' } });
    fireEvent.change(screen.getByLabelText(/^ชื่อผู้ใช้งาน/), { target: { value: 'nk003' } });
    fireEvent.change(screen.getByLabelText(/^รหัสผ่าน/), { target: { value: 'Password123!' } });
    await waitFor(() => expect(screen.getByRole('button', { name: 'เพิ่มครู/อาจารย์' })).toBeEnabled());
    fireEvent.click(screen.getByRole('button', { name: 'เพิ่มครู/อาจารย์' }));

    await waitFor(() => {
      expect(onSubmitForm).toHaveBeenCalledWith({
        fullName: 'สมหญิง รักเรียน',
        username: 'nk003',
        password: 'Password123!',
        idCard: '',
        birthDate: null,
        jobTitle: '',
        avatar: MOCK_AVATAR_DATA_URL,
      });
    });
  });

  it('omits avatar after uploading then removing it', async () => {
    const onSubmitForm = vi.fn<(data: AddTeacherInfo) => void>();
    renderDrawer({ data: [{ username: 'nk001' }], onSubmitForm });
    const fileInput = screen.getByLabelText('อัปโหลดรูป', { selector: 'input[type="file"]' });

    fireEvent.change(fileInput, {
      target: { files: [new File(['img'], 'avatar.png', { type: 'image/png' })] },
    });
    fireEvent.click(await screen.findByRole('button', { name: 'ลบรูป' }));

    fireEvent.change(screen.getByLabelText(/^ชื่อ(\s|\*|$)/), { target: { value: 'สมหญิง' } });
    fireEvent.change(screen.getByLabelText(/^นามสกุล/), { target: { value: 'รักเรียน' } });
    fireEvent.change(screen.getByLabelText(/^ชื่อผู้ใช้งาน/), { target: { value: 'nk004' } });
    fireEvent.change(screen.getByLabelText(/^รหัสผ่าน/), { target: { value: 'Password123!' } });
    await waitFor(() => expect(screen.getByRole('button', { name: 'เพิ่มครู/อาจารย์' })).toBeEnabled());
    fireEvent.click(screen.getByRole('button', { name: 'เพิ่มครู/อาจารย์' }));

    await waitFor(() => expect(onSubmitForm).toHaveBeenCalledTimes(1));
    expect(Object.hasOwn(onSubmitForm.mock.calls[0][0], 'avatar')).toBe(false);
  });
});
