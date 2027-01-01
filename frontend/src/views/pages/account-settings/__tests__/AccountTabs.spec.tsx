import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createAppAbility } from '@/configs/acl';
import AbilityContext from '@/layouts/components/acl/AbilityContext';

import TabAccount from '../TabAccount';
import TabTeacherAccount from '../TabTeacherAccount';

const mocks = vi.hoisted(() => ({
  updateProfile: vi.fn(),
  fetchDepartment: vi.fn(),
  fetchClassroom: vi.fn(),
  auth: {
    setUser: vi.fn(),
    user: {
      id: 'user-1',
      account: { id: 'account-1', title: 'นาย', firstName: 'สมชาย', lastName: 'ใจดี', avatar: '/statics/me.webp' },
      teacher: { id: 'teacher-1', jobTitle: 'ข้าราชการ', academicStanding: '', department: { id: 'dep-2' } },
      teacherOnClassroom: ['room-1'],
    },
  },
}));

// vitest บน Bun คืนค่า z เป็น undefined จาก entry หลักของ zod จึงประกอบ namespace ให้เอง
vi.mock('zod', async (importOriginal) => {
  const zod = await importOriginal<typeof import('zod')>();

  return { ...zod, z: zod.z ?? zod };
});
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => mocks.auth }));
vi.mock('@/hooks/queries/useAuth', () => ({
  useCurrentUser: () => ({ refetch: vi.fn().mockResolvedValue({ data: mocks.auth.user }) }),
}));
vi.mock('@/hooks/useImageQuery', () => ({ default: (src: string) => ({ isLoading: false, image: src }) }));
vi.mock('@/store/index', () => ({
  useClassroomStore: (select: (state: unknown) => unknown) => select({ fetchClassroom: mocks.fetchClassroom }),
  useDepartmentStore: (select: (state: unknown) => unknown) => select({ fetchDepartment: mocks.fetchDepartment }),
}));
vi.mock('@/store/apps/teacher', () => ({
  useTeacherStore: (select: (state: unknown) => unknown) => select({ updateProfile: mocks.updateProfile }),
}));

describe.each([
  ['TabAccount', TabAccount],
  ['TabTeacherAccount', TabTeacherAccount],
])('%s', (_name, Tab) => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.updateProfile.mockResolvedValue({});
    mocks.fetchDepartment.mockResolvedValue([
      { id: 'dep-1', name: 'ช่างยนต์' },
      { id: 'dep-2', name: 'ช่างไฟฟ้า' },
    ]);
    mocks.fetchClassroom.mockResolvedValue([
      { id: 'room-1', name: 'ปวช.1/1' },
      { id: 'room-2', name: 'ปวช.1/2' },
    ]);
  });

  it('keeps labels outside the outline for empty and populated controls', async () => {
    const { container } = render(
      <QueryClientProvider client={new QueryClient()}>
        <Tab />
      </QueryClientProvider>,
    );
    await screen.findByText('ช่างไฟฟ้า');
    expect(screen.getByLabelText(/^ชื่อ\s/)).toHaveValue('สมชาย');
    expect(screen.getByRole('combobox', { name: /คำนำหน้า/ })).toBeTruthy();
    expect(screen.getByRole('combobox', { name: /วิทยฐานะ/ })).toBeTruthy();
    expect(screen.getByRole('combobox', { name: /ครูที่ปรึกษา/ })).toBeTruthy();
    expect(container.querySelectorAll('label.MuiInputLabel-root')).toHaveLength(0);
    expect(container.querySelectorAll('label.MuiFormLabel-root')).toHaveLength(9);
  });

  it('keeps edits made while options load, and saves the loaded department, classrooms and a removed photo', async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <Tab />
      </QueryClientProvider>,
    );
    fireEvent.change(screen.getByPlaceholderText('ชื่อ'), { target: { value: 'สมหมาย' } });

    expect(screen.getByText('นายสมหมาย ใจดี')).toBeTruthy();
    expect(screen.queryByText('นายสมชาย ใจดี')).toBeNull();
    expect(await screen.findByText('ช่างไฟฟ้า')).toBeTruthy();
    expect(await screen.findByText('ปวช.1/1')).toBeTruthy();
    fireEvent.click(screen.getByText('รีเซ็ตรูป'));
    fireEvent.click(screen.getByText('บันทึกการเปลี่ยนแปลง'));

    await waitFor(() => expect(mocks.updateProfile).toHaveBeenCalledTimes(1));
    expect(mocks.updateProfile.mock.calls[0][0]).toMatchObject({
      id: 'teacher-1',
      teacher: { departmentId: 'dep-2', jobTitle: 'ข้าราชการ' },
      account: { firstName: 'สมหมาย', avatar: null, birthDate: null },
      classrooms: ['room-1'],
    });
  });

  it.each([
    ['locks the classrooms for a teacher, whose change the server would ignore', false],
    ['lets someone who may edit teachers choose the classrooms', true],
  ])('%s', async (_title, mayEdit) => {
    const ability = createAppAbility(mayEdit ? [{ action: 'manage', subject: 'teachers.update' }] : []);
    render(
      <QueryClientProvider client={new QueryClient()}>
        <AbilityContext.Provider value={ability}>
          <Tab />
        </AbilityContext.Provider>
      </QueryClientProvider>,
    );
    await screen.findByText('ปวช.1/1');
    const field = screen.getByRole('combobox', { name: /ครูที่ปรึกษา/ });
    fireEvent.mouseDown(field);
    fireEvent.keyDown(field, { key: 'ArrowDown' });

    expect(field.hasAttribute('readonly')).toBe(!mayEdit);
    expect(Boolean(screen.queryByRole('option', { name: 'ปวช.1/2' }))).toBe(mayEdit);
    expect(Boolean(screen.queryByText('ติดต่อผู้ดูแลระบบเพื่อเปลี่ยนห้อง'))).toBe(!mayEdit);
  });
});
