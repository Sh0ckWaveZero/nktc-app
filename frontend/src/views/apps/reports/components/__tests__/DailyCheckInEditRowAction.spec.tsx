import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { DailyReportRow } from '../../daily-report.types';
import DailyCheckInEditRowAction from '../DailyCheckInEditRowAction';

const row: DailyReportRow = {
  id: 'row-1',
  student: { id: 's-1', studentId: '1001', status: 'normal' },
  account: { title: 'นาย', firstName: 'ชื่อ1', lastName: 'สกุล' },
  teacher: { account: { title: 'ครู', firstName: 'ใจดี', lastName: 'มาก' } },
  checkInStatus: 'absent',
};

const renderAction = (disabledReason?: string) => {
  const onEdit = vi.fn();
  render(<DailyCheckInEditRowAction id='edit-1' disabledReason={disabledReason} row={row} onEdit={onEdit} />);
  fireEvent.click(screen.getByRole('button', { name: 'ตัวเลือกของนายชื่อ1 สกุล' }));

  return onEdit;
};

describe('DailyCheckInEditRowAction', () => {
  it('opens the edit form of its own row', () => {
    const onEdit = renderAction();

    fireEvent.click(screen.getByRole('menuitem', { name: 'แก้ไขเช็คชื่อ' }));

    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledWith(row);
  });

  it('stays disabled and says why', () => {
    const onEdit = renderAction('นักศึกษาฝึกงานไม่ต้องเช็คชื่อ');
    const item = screen.getByRole('menuitem', { name: /นักศึกษาฝึกงานไม่ต้องเช็คชื่อ/ });

    expect(item).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(item);

    expect(onEdit).not.toHaveBeenCalled();
  });
});
