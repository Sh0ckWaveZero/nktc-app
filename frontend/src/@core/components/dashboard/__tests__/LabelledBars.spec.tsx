import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { describe, expect, it } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import LabelledBars from '../LabelledBars';

const renderBars = (ui: Parameters<typeof render>[0]) => render(<ThemeProvider theme={appTheme}>{ui}</ThemeProvider>);

describe('LabelledBars', () => {
  it('scales each progressbar against the given max', () => {
    renderBars(
      <LabelledBars
        max={20}
        rows={[
          { id: 'active', label: 'เช็คชื่อแล้ว', value: 5, color: 'success' },
          { id: 'inactive', label: 'ยังไม่เช็คชื่อ', value: 15, color: 'warning' },
        ]}
      />,
    );

    expect(screen.getByRole('progressbar', { name: 'เช็คชื่อแล้ว' })).toHaveAttribute('aria-valuenow', '25');
    expect(screen.getByRole('progressbar', { name: 'ยังไม่เช็คชื่อ' })).toHaveAttribute('aria-valuenow', '75');
  });

  it('defaults the max to the largest value', () => {
    renderBars(
      <LabelledBars
        rows={[
          { id: 'half', label: 'ครึ่งหนึ่ง', value: 10, color: 'primary' },
          { id: 'full', label: 'เต็ม', value: 20, color: 'success' },
        ]}
      />,
    );

    expect(screen.getByRole('progressbar', { name: 'ครึ่งหนึ่ง' })).toHaveAttribute('aria-valuenow', '50');
    expect(screen.getByRole('progressbar', { name: 'เต็ม' })).toHaveAttribute('aria-valuenow', '100');
  });

  it('renders zero progress when the max is zero', () => {
    renderBars(<LabelledBars max={0} rows={[{ id: 'zero', label: 'ว่าง', value: 5, color: 'error' }]} />);

    expect(screen.getByRole('progressbar', { name: 'ว่าง' })).toHaveAttribute('aria-valuenow', '0');
  });

  it('shows the custom display value instead of the raw number', () => {
    renderBars(
      <LabelledBars
        rows={[
          { id: 'text', label: 'มีข้อความ', value: 12, color: 'info', displayValue: '12 คน' },
          { id: 'plain', label: 'ไม่มีข้อความ', value: 12345, color: 'primary' },
        ]}
      />,
    );

    expect(screen.getByText('12 คน')).toBeInTheDocument();
    expect(screen.getByText('12,345')).toBeInTheDocument();
  });
});
