import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Classroom } from '@/types/apps/teacherTypes';
import AddClassroomDrawer from '../AddClassroomDrawer';

const hoisted = vi.hoisted(() => ({ classrooms: [] as Classroom[], isLoading: true }));

vi.mock('@/hooks/queries/useClassrooms', () => ({
  useClassrooms: () => ({ data: hoisted.classrooms, isLoading: hoisted.isLoading }),
}));

const classrooms: Classroom[] = [
  { id: 'c-1', name: 'ม.1/1', department: { name: 'วิชาการ' } },
  { id: 'c-2', name: 'ม.2/1', department: { name: 'วิชาการ' } },
];

const buildDrawer = (defaultValues: Classroom[]) => (
  <AddClassroomDrawer open toggle={vi.fn()} onSubmitted={vi.fn()} defaultValues={defaultValues} />
);

const renderDrawer = (defaultValues: Classroom[]) => {
  const queryClient = new QueryClient();

  return render(buildDrawer(defaultValues), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });
};

const getSelectedClassroomLabels = () =>
  [...document.querySelectorAll('.MuiChip-label')].map((label) => label.textContent);

describe('AddClassroomDrawer', () => {
  beforeEach(() => {
    hoisted.classrooms = classrooms;
    hoisted.isLoading = false;
  });

  afterEach(cleanup);

  it('should be a named dialog closed by a real button', () => {
    renderDrawer([classrooms[0]]);

    expect(screen.getByRole('dialog', { name: 'เพิ่มห้องที่ปรึกษา' })).toBeInTheDocument();
    expect(document.getElementById('add-classroom-drawer-close')).toBe(screen.getByRole('button', { name: 'ปิด' }));
  });

  it('should start from the classrooms the teacher already advises', () => {
    renderDrawer([classrooms[0]]);

    expect(getSelectedClassroomLabels()).toEqual(['ม.1/1']);
  });

  it('should start over when the teacher changes', () => {
    const { rerender } = renderDrawer([classrooms[0]]);

    rerender(buildDrawer([classrooms[1]]));

    expect(getSelectedClassroomLabels()).toEqual(['ม.2/1']);
  });

  it('should select the advised classrooms once they finish loading', async () => {
    hoisted.classrooms = [];
    hoisted.isLoading = true;
    const { rerender } = renderDrawer([]);

    expect(screen.getByRole('status')).toHaveAccessibleName('กำลังโหลดข้อมูล');

    hoisted.classrooms = classrooms;
    hoisted.isLoading = false;
    rerender(buildDrawer([classrooms[0]]));

    expect(await screen.findByText('ม.1/1', { selector: '.MuiChip-label' })).toBeInTheDocument();
  });

  it('should submit the selected classrooms', async () => {
    const onSubmitted = vi.fn();
    const queryClient = new QueryClient();

    render(<AddClassroomDrawer open toggle={vi.fn()} onSubmitted={onSubmitted} defaultValues={[classrooms[0]]} />, {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      ),
    });

    fireEvent.click(screen.getByRole('button', { name: 'บันทึกข้อมูล' }));

    await waitFor(() => expect(onSubmitted).toHaveBeenCalledTimes(1));
    expect(onSubmitted.mock.calls[0][1]).toEqual([classrooms[0]]);
  });

  it('should show teacher name, filter classrooms by search and clear selection', () => {
    const queryClient = new QueryClient();
    render(
      <AddClassroomDrawer
        open
        toggle={vi.fn()}
        onSubmitted={vi.fn()}
        defaultValues={classrooms}
        teacherName='นายสมชาย สอนดี'
      />,
      {
        wrapper: ({ children }: { children: ReactNode }) => (
          <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        ),
      },
    );

    expect(screen.getByText('นายสมชาย สอนดี')).toBeInTheDocument();
    expect(screen.getByText('เลือกแล้ว 2 ห้อง')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('ค้นหาชื่อห้อง แผนก หรือสาขา'), { target: { value: 'ม.2/1' } });
    expect(screen.queryByRole('checkbox', { name: 'ม.1/1' })).not.toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'ม.2/1' })).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('ค้นหาชื่อห้อง แผนก หรือสาขา'), { target: { value: 'ไม่มีห้องนี้' } });
    expect(screen.getByText('ไม่พบห้องที่ค้นหา')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'ล้างทั้งหมด' }));
    expect(screen.getByText('ยังไม่ได้เลือกห้องที่ปรึกษา')).toBeInTheDocument();
    expect(screen.getByText('เลือกอย่างน้อย 1 ห้อง')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'บันทึกข้อมูล' })).toBeDisabled();
    expect(screen.queryByText('กรุณาเลือกห้องที่ปรึกษา')).not.toBeInTheDocument();
  });

  it('should collapse and expand department groups and toggle all groups', async () => {
    hoisted.classrooms = [
      { id: 'c-1', name: 'ปวช.1/1', department: { name: 'ช่างยนต์' }, level: { levelName: 'ปวช.1' } },
      { id: 'c-2', name: 'ปวช.2/1', department: { name: 'เทคโนโลยีสารสนเทศ' }, level: { levelName: 'ปวช.2' } },
    ];
    renderDrawer([hoisted.classrooms[0]]);

    const autoGroupButton = screen.getByRole('button', { name: /ช่างยนต์/ });
    expect(autoGroupButton).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('checkbox', { name: 'ปวช.1/1' })).toBeInTheDocument();

    fireEvent.click(autoGroupButton);
    expect(autoGroupButton).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(screen.queryByRole('checkbox', { name: 'ปวช.1/1' })).not.toBeInTheDocument());

    fireEvent.click(autoGroupButton);
    expect(autoGroupButton).toHaveAttribute('aria-expanded', 'true');
    expect(await screen.findByRole('checkbox', { name: 'ปวช.1/1' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'ย่อทั้งหมด' }));
    expect(screen.getByRole('button', { name: 'ขยายทั้งหมด' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'ขยายทั้งหมด' }));
    expect(screen.getByRole('button', { name: 'ย่อทั้งหมด' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'เฉพาะที่เลือก' }));
    expect(screen.getByRole('checkbox', { name: 'ปวช.1/1' })).toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: 'ปวช.2/1' })).not.toBeInTheDocument();
  });
});
