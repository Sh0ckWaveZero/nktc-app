import { cleanup, fireEvent, render, screen } from '@testing-library/react';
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

  it('should submit the selected classrooms', () => {
    const onSubmitted = vi.fn();
    const queryClient = new QueryClient();

    render(<AddClassroomDrawer open toggle={vi.fn()} onSubmitted={onSubmitted} defaultValues={[classrooms[0]]} />, {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      ),
    });

    fireEvent.click(screen.getByRole('button', { name: 'บันทึกข้อมูล' }));

    expect(onSubmitted).toHaveBeenCalledTimes(1);
    expect(onSubmitted.mock.calls[0][1]).toEqual([classrooms[0]]);
  });
});
