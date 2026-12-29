import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';
import SdqRowActions from '../SdqRowActions';

const ROW_ID = 'row-1';

const buildRow = (hasRecord = false): TeacherVisitStudentRow => ({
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
  visitDetail: hasRecord ? { sdqAssessments: [{ id: 'assessment-1' }] } : null,
});

const openMenu = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const itemNames = () => screen.getAllByRole('menuitem').map((item) => item.textContent);

const renderActions = (row: TeacherVisitStudentRow) => {
  const handlers = { onAssess: vi.fn(), onShowHistory: vi.fn() };
  render(<SdqRowActions row={row} {...handlers} />);
  openMenu('ตัวเลือกของสมชาย ใจดี');

  return handlers;
};

describe('SdqRowActions', () => {
  it('offers only เริ่มประเมิน when the student has no assessment yet', () => {
    renderActions(buildRow(false));

    expect(itemNames()).toEqual(['เริ่มประเมิน']);
  });

  it('offers ประเมินใหม่ and ประวัติ when an assessment exists', () => {
    renderActions(buildRow(true));

    expect(itemNames()).toEqual(['ประเมินใหม่', 'ประวัติ']);
  });

  it('starts the assessment with the row', () => {
    const row = buildRow(true);
    const { onAssess, onShowHistory } = renderActions(row);

    fireEvent.click(screen.getByRole('menuitem', { name: 'ประเมินใหม่' }));

    expect(onAssess).toHaveBeenCalledWith(row);
    expect(onShowHistory).not.toHaveBeenCalled();
  });

  it('opens the history with the row', () => {
    const row = buildRow(true);
    const { onAssess, onShowHistory } = renderActions(row);

    fireEvent.click(screen.getByRole('menuitem', { name: 'ประวัติ' }));

    expect(onShowHistory).toHaveBeenCalledWith(row);
    expect(onAssess).not.toHaveBeenCalled();
  });
});
