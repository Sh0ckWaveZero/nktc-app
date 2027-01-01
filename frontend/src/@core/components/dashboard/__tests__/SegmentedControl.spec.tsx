import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import SegmentedControl from '../SegmentedControl';

const renderControl = (ui: Parameters<typeof render>[0]) =>
  render(<ThemeProvider theme={appTheme}>{ui}</ThemeProvider>);

describe('SegmentedControl', () => {
  it('calls onChange with the clicked option value', () => {
    const onChange = vi.fn();
    renderControl(
      <SegmentedControl
        value='daily'
        onChange={onChange}
        aria-label='มุมมองอัตราการเข้าแถว'
        options={[
          { value: 'daily', label: 'รายวัน', id: 'view-daily' },
          { value: 'status', label: 'สถานะ', id: 'view-status' },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'สถานะ' }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('status');
  });

  it('exposes the group aria-label and every option id', () => {
    renderControl(
      <SegmentedControl
        value='daily'
        onChange={() => undefined}
        aria-label='มุมมองอัตราการเข้าแถว'
        options={[
          { value: 'daily', label: 'รายวัน', id: 'view-daily' },
          { value: 'status', label: 'สถานะ', id: 'view-status' },
        ]}
      />,
    );

    expect(screen.getByRole('group', { name: 'มุมมองอัตราการเข้าแถว' })).toBeInTheDocument();
    expect(document.getElementById('view-daily')).not.toBeNull();
    expect(document.getElementById('view-status')).not.toBeNull();
  });

  it('marks the active option as selected', () => {
    renderControl(
      <SegmentedControl
        value='status'
        onChange={() => undefined}
        aria-label='มุมมองทดสอบ'
        options={[
          { value: 'daily', label: 'รายวัน', id: 'view-daily' },
          { value: 'status', label: 'สถานะ', id: 'view-status' },
        ]}
      />,
    );

    expect(document.getElementById('view-status')).toHaveAttribute('aria-pressed', 'true');
    expect(document.getElementById('view-daily')).toHaveAttribute('aria-pressed', 'false');
  });
});
