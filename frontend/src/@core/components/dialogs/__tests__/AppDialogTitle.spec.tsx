import Dialog from '@mui/material/Dialog';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import AppDialogTitle from '../AppDialogTitle';

describe('AppDialogTitle', () => {
  it('names the dialog and closes it from the corner button', () => {
    const onClose = vi.fn();
    render(
      <Dialog open>
        <AppDialogTitle title='เพิ่มห้องเรียน' description='กรอกข้อมูลห้อง' onClose={onClose} />
      </Dialog>,
    );

    expect(screen.getByRole('dialog', { name: 'เพิ่มห้องเรียน' })).toBeInTheDocument();
    expect(screen.getByText('กรอกข้อมูลห้อง')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'ปิด' }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('locks the close button while the dialog is saving', () => {
    render(<AppDialogTitle title='เพิ่มห้องเรียน' onClose={vi.fn()} isCloseDisabled />);

    expect(screen.getByRole('button', { name: 'ปิด' })).toBeDisabled();
  });
});
