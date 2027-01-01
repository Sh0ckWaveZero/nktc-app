import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import RemoveStudentRowAction from '../RemoveStudentRowAction';

describe('RemoveStudentRowAction', () => {
  it('removes the student of its own row from the list', () => {
    const onRemove = vi.fn();
    render(<RemoveStudentRowAction id='remove-1' studentName='สมชาย ใจดี' onRemove={onRemove} />);

    fireEvent.click(screen.getByRole('button', { name: 'ตัวเลือกของสมชาย ใจดี' }));
    expect(onRemove).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('menuitem', { name: 'นำรายชื่อออก' }));

    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});
