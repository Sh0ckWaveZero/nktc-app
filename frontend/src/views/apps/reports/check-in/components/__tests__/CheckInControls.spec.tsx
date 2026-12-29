import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import CheckInControls from '../CheckInControls';

vi.mock('@/@core/components/mui/date-picker-thai', () => ({
  default: () => <div data-testid='thai-date-picker' />,
}));

const defaultProps = {
  classrooms: [{ id: 'classroom-1', name: 'ปวช.1/1' }],
  defaultClassroom: { id: 'classroom-1', name: 'ปวช.1/1' },
  currentStudentsCount: 2,
  pendingCount: 0,
  checkedCount: 2,
  loading: false,
  hasSavedCheckIn: true,
  selectedDate: new Date('2026-08-12T00:00:00+07:00'),
  onClassroomChange: vi.fn(),
  onDateChange: vi.fn(),
  onClear: vi.fn(),
  onSaveCheckIn: vi.fn(),
};

describe('CheckInControls development reset', () => {
  it('does not render Reset when the development flag is disabled', () => {
    render(<CheckInControls {...defaultProps} />);

    expect(screen.queryByText('บันทึกข้อมูลการเช็คชื่อเรียบร้อยแล้ว')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reset การเช็คชื่อ' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'บันทึกการเช็คชื่อ' })).not.toBeInTheDocument();
  });

  it('confirms before resetting a saved check-in', async () => {
    const handleResetCheckIn = vi.fn();

    render(
      <CheckInControls {...defaultProps} developmentReset={{ isResetting: false, onReset: handleResetCheckIn }} />,
    );

    const resetButton = screen.getByRole('button', { name: 'Reset การเช็คชื่อ' });

    expect(resetButton).toHaveClass('MuiButton-contained', 'MuiButton-colorWarning');

    fireEvent.click(resetButton);

    const resetDialog = screen.getByRole('dialog', { name: 'Reset ข้อมูลการเช็คชื่อ?' });

    expect(resetDialog).toHaveAttribute('id', 'checkin-reset-dialog');
    expect(resetDialog).toHaveAttribute('aria-describedby', 'checkin-reset-dialog-description');
    expect(screen.getByRole('button', { name: 'ยกเลิก' })).toHaveFocus();

    fireEvent.click(screen.getByRole('button', { name: 'ยืนยัน Reset' }));

    expect(handleResetCheckIn).toHaveBeenCalledOnce();
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Reset ข้อมูลการเช็คชื่อ?' })).not.toBeInTheDocument();
    });
  });

  it('clears the picked statuses only after confirming', () => {
    const onClear = vi.fn();
    render(<CheckInControls {...defaultProps} hasSavedCheckIn={false} onClear={onClear} />);

    fireEvent.click(screen.getByRole('button', { name: 'ล้างที่เลือก' }));
    expect(onClear).not.toHaveBeenCalled();

    const dialog = screen.getByRole('dialog', { name: 'ล้างสถานะที่เลือกไว้?' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'ล้างที่เลือก' }));
    expect(onClear).toHaveBeenCalledOnce();
  });

  it('has nothing to clear before a status is picked', () => {
    render(<CheckInControls {...defaultProps} hasSavedCheckIn={false} checkedCount={0} />);

    expect(screen.getByRole('button', { name: 'ล้างที่เลือก' })).toBeDisabled();
  });

  it('picks the classroom in the shared filter', async () => {
    const onClassroomChange = vi.fn();
    render(
      <CheckInControls
        {...defaultProps}
        classrooms={[...defaultProps.classrooms, { id: 'classroom-2', name: 'ปวช.1/2' }]}
        onClassroomChange={onClassroomChange}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /ห้องเรียน/ }));
    fireEvent.click(await screen.findByRole('menuitemradio', { name: 'ปวช.1/2' }));

    expect(onClassroomChange).toHaveBeenCalledWith('ปวช.1/2');
  });
});
