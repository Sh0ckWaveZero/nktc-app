import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';
import VisitRowActions from '../VisitRowActions';

const ROW_ID = 'v-1';

const buildRow = (overrides: Partial<TeacherVisitStudentRow> = {}): TeacherVisitStudentRow => ({
  id: ROW_ID,
  studentKey: 'key-1',
  studentId: '6601',
  fullName: 'สมชาย ใจดี',
  classroomId: 'room-1',
  classroomName: 'ปวช.1',
  visitId: null,
  visitDate: null,
  visitNo: null,
  academicYear: '2569',
  visitStatus: 'pending',
  images: [],
  ...overrides,
});

const openMenu = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const itemNames = () => screen.getAllByRole('menuitem').map((item) => item.textContent);

const renderActions = (row: TeacherVisitStudentRow) => {
  const handlers = { onOpenDetail: vi.fn(), onOpenRecord: vi.fn() };
  render(<VisitRowActions row={row} {...handlers} />);
  openMenu('ตัวเลือกของสมชาย ใจดี');

  return handlers;
};

describe('VisitRowActions', () => {
  it('offers บันทึกเยี่ยมบ้าน while the visit is not recorded', () => {
    renderActions(buildRow());

    expect(itemNames()).toEqual(['ดูข้อมูล', 'บันทึกเยี่ยมบ้าน']);
  });

  it('offers แก้ไขบันทึก once the visit is recorded', () => {
    renderActions(buildRow({ visitId: 'visit-1', visitStatus: 'recorded' }));

    expect(itemNames()).toEqual(['ดูข้อมูล', 'แก้ไขบันทึก']);
  });

  it('opens the detail of its own row', () => {
    const row = buildRow();
    const { onOpenDetail, onOpenRecord } = renderActions(row);

    fireEvent.click(screen.getByRole('menuitem', { name: 'ดูข้อมูล' }));

    expect(onOpenDetail).toHaveBeenCalledWith(row);
    expect(onOpenRecord).not.toHaveBeenCalled();
  });

  it('opens the record form of its own row', () => {
    const row = buildRow();
    const { onOpenDetail, onOpenRecord } = renderActions(row);

    fireEvent.click(screen.getByRole('menuitem', { name: 'บันทึกเยี่ยมบ้าน' }));

    expect(onOpenRecord).toHaveBeenCalledWith(row);
    expect(onOpenDetail).not.toHaveBeenCalled();
  });
});
