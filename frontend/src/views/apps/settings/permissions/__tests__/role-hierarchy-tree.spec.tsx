import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { DEFAULT_PERMISSIONS } from '@/configs/permissions';
import RoleHierarchyTree from '../role-hierarchy-tree';

describe('RoleHierarchyTree', () => {
  it('renders every role node with real user counts and switches role when clicked', () => {
    const onSelect = vi.fn();
    render(
      <RoleHierarchyTree
        activeRole='Teacher'
        roles={DEFAULT_PERMISSIONS}
        counts={{ Admin: 4, Executive: 3, Teacher: 132, Student: 1694, Parent: 0 }}
        isLoading={false}
        onSelect={onSelect}
      />,
    );

    expect(screen.getByText('ผังสิทธิ์ตามบทบาทในระบบ')).toBeInTheDocument();
    expect(screen.getByText('4 บัญชี')).toBeInTheDocument();
    expect(screen.getByText('3 บัญชี')).toBeInTheDocument();
    expect(screen.getByText('1,694 บัญชี')).toBeInTheDocument();

    const executiveNode = screen.getByRole('button', { name: /ผู้บริหาร/ });
    fireEvent.click(executiveNode);
    expect(onSelect).toHaveBeenCalledWith('Executive');
  });

  it('shows dynamic executive and department hints when org chart data is provided', () => {
    render(
      <RoleHierarchyTree
        activeRole='Executive'
        roles={DEFAULT_PERMISSIONS}
        counts={{ Admin: 4, Executive: 0, Teacher: 135, Student: 1694, Parent: 0 }}
        orgChart={{
          executives: [
            {
              userId: 'u1',
              teacherId: 't0',
              username: 'dep1',
              name: 'รองผู้อำนวยการ ทดสอบ',
              avatar: null,
              jobTitle: 'รองผู้อำนวยการ',
              role: 'Teacher',
              departmentName: null,
            },
          ],
          departments: [
            {
              id: 'd1',
              departmentId: 'D01',
              name: 'เทคโนโลยีสารสนเทศ',
              icon: null,
              status: 'active',
              headTeacher: null,
              teacherCount: 6,
              classroomCount: 12,
              studentCount: 87,
              programCount: 2,
              levels: [],
            },
          ],
        }}
        isLoading={false}
        onSelect={vi.fn()}
      />,
    );

    expect(screen.getByText('อ่านทั้งวิทยาลัย (มี ผอ./รองฯ 1 คน)')).toBeInTheDocument();
    expect(screen.getByText('ห้องที่ปรึกษา ดูแล 1 แผนกวิชา')).toBeInTheDocument();
  });

  it('shows skeletons while loading instead of 0 counts', () => {
    render(<RoleHierarchyTree activeRole='Admin' isLoading onSelect={vi.fn()} />);
    expect(screen.getAllByRole('status', { name: 'กำลังโหลดจำนวนผู้ใช้งาน' }).length).toBeGreaterThan(0);
  });
});
