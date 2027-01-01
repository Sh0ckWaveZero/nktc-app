import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import type { ChangeEvent, ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { appTheme } from '@/@core/theme/__tests__/fixtures';
import type { Teacher } from '@/views/apps/teacher/list/utils/teacherUtils';
import DialogEditUserInfo from '../DialogEditUserInfo';

const MOCK_AVATAR_DATA_URL = 'data:image/webp;base64,dXBkYXRlZA==';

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

const createTeacher = (avatar?: string): Teacher => ({
  id: 't-1',
  teacherId: 'T001',
  jobTitle: 'ข้าราชการ',
  status: 'active',
  user: {
    id: 'u-1',
    username: 'nk200',
    email: 'nk200@example.ac.th',
    role: 'Teacher',
    account: {
      id: 'a-1',
      firstName: 'มานะ',
      lastName: 'ใจงาม',
      idCard: '',
      birthDate: null,
      ...(avatar ? { avatar } : {}),
    },
  },
});

const renderDialog = (data: Teacher, onSubmitForm = vi.fn<(payload: Teacher) => void>()) => {
  const onClose = vi.fn<() => void>();
  const result = render(<DialogEditUserInfo show data={data} onClose={onClose} onSubmitForm={onSubmitForm} />, {
    wrapper: ({ children }: { children: ReactNode }) => <ThemeProvider theme={appTheme}>{children}</ThemeProvider>,
  });
  return { ...result, onSubmitForm, onClose };
};

describe('DialogEditUserInfo', () => {
  it('enables save when uploading a new avatar without editing text fields', async () => {
    const { onSubmitForm } = renderDialog(createTeacher());
    const saveButton = screen.getByRole('button', { name: 'บันทึกการเปลี่ยนแปลง' });

    await waitFor(() => expect(saveButton).toBeDisabled());

    const fileInput = screen.getByLabelText('อัปโหลดรูป', { selector: 'input[type="file"]' });
    fireEvent.change(fileInput, {
      target: { files: [new File(['img'], 'avatar.png', { type: 'image/png' })] },
    });

    await waitFor(() => expect(saveButton).toBeEnabled());
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(onSubmitForm).toHaveBeenCalledWith(expect.objectContaining({ id: 't-1', avatar: MOCK_AVATAR_DATA_URL }));
    });
  });

  it('submits null avatar when removing a saved avatar', async () => {
    const { onSubmitForm } = renderDialog(createTeacher('data:image/png;base64,c2F2ZWQ='));
    const saveButton = screen.getByRole('button', { name: 'บันทึกการเปลี่ยนแปลง' });

    await waitFor(() => expect(saveButton).toBeDisabled());
    expect(screen.getByRole('img', { name: 'รูปโปรไฟล์ครู' })).toHaveAttribute(
      'src',
      'data:image/png;base64,c2F2ZWQ=',
    );

    fireEvent.click(screen.getByRole('button', { name: 'ลบรูป' }));

    await waitFor(() => expect(saveButton).toBeEnabled());
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(onSubmitForm).toHaveBeenCalledWith(expect.objectContaining({ id: 't-1', avatar: null }));
    });
  });

  it('omits avatar from payload when only text fields change', async () => {
    const { onSubmitForm } = renderDialog(createTeacher('data:image/png;base64,c2F2ZWQ='));
    const saveButton = screen.getByRole('button', { name: 'บันทึกการเปลี่ยนแปลง' });

    fireEvent.change(screen.getByLabelText(/^ชื่อ(\s|\*|$)/), { target: { value: 'สมชาย' } });
    await waitFor(() => expect(saveButton).toBeEnabled());
    fireEvent.click(saveButton);

    await waitFor(() => expect(onSubmitForm).toHaveBeenCalledTimes(1));
    const submittedPayload = onSubmitForm.mock.calls[0][0];
    expect(Object.hasOwn(submittedPayload, 'avatar')).toBe(false);
    expect(submittedPayload.firstName).toBe('สมชาย');
  });

  it('allows saving an avatar when jobTitle is empty and omits untouched masked idCard', async () => {
    const teacherWithoutJobTitle: Teacher = {
      ...createTeacher(),
      jobTitle: '',
      user: {
        ...createTeacher().user!,
        account: {
          ...createTeacher().user!.account!,
          idCard: 'x-xxxx-xxxxx-x-12',
        },
      },
    };
    const { onSubmitForm } = renderDialog(teacherWithoutJobTitle);
    const saveButton = screen.getByRole('button', { name: 'บันทึกการเปลี่ยนแปลง' });

    const fileInput = screen.getByLabelText('อัปโหลดรูป', { selector: 'input[type="file"]' });
    fireEvent.change(fileInput, {
      target: { files: [new File(['img'], 'avatar.png', { type: 'image/png' })] },
    });

    await waitFor(() => expect(saveButton).toBeEnabled());
    fireEvent.click(saveButton);

    await waitFor(() => expect(onSubmitForm).toHaveBeenCalledTimes(1));
    const submittedPayload = onSubmitForm.mock.calls[0][0];
    expect(submittedPayload.avatar).toBe(MOCK_AVATAR_DATA_URL);
    expect(Object.hasOwn(submittedPayload, 'idCard')).toBe(false);
  });
});
