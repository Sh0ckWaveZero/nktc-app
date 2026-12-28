import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { describe, expect, it } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import PeriodHeader from '../PeriodHeader';

const renderPeriod = (ui: Parameters<typeof render>[0]) =>
  render(<ThemeProvider theme={appTheme}>{ui}</ThemeProvider>);

describe('PeriodHeader', () => {
  it('renders labels, values and captions for every column', () => {
    renderPeriod(
      <PeriodHeader
        id='period-header-test'
        columns={[
          { label: 'เข้าแถวเฉลี่ย', value: '93.50%', caption: 'จาก 16 วันที่เช็คชื่อ' },
          { label: 'นักเรียนทั้งหมด', value: '320', caption: '4,120 รายการเช็คชื่อ' },
        ]}
      />,
    );

    expect(screen.getByText('เข้าแถวเฉลี่ย')).toBeInTheDocument();
    expect(screen.getByText('93.50%')).toBeInTheDocument();
    expect(screen.getByText('จาก 16 วันที่เช็คชื่อ')).toBeInTheDocument();
    expect(screen.getByText('นักเรียนทั้งหมด')).toBeInTheDocument();
    expect(screen.getByText('320')).toBeInTheDocument();
    expect(screen.getByText('4,120 รายการเช็คชื่อ')).toBeInTheDocument();
    expect(document.getElementById('period-header-test')).toBeInTheDocument();
  });

  it('omits the caption when a column has none', () => {
    const { container } = renderPeriod(
      <PeriodHeader columns={[{ label: 'เข้าแถวเฉลี่ย', value: '93.50%' }]} />,
    );

    expect(container.querySelectorAll('p')).toHaveLength(1);
    expect(container.querySelector('p')?.textContent).toBe('93.50%');
  });
});
