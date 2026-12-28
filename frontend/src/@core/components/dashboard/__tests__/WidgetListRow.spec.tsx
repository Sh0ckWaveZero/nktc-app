import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import WidgetListRow from '../WidgetListRow';

vi.mock('next/link', () => ({
  default: ({ children, href = '/', onClick, ...rest }: ComponentProps<'a'>) => (
    <a
      href={href}
      {...rest}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
      }}
    >
      {children}
    </a>
  ),
}));

const renderRow = (ui: Parameters<typeof render>[0]) => render(<ThemeProvider theme={appTheme}>{ui}</ThemeProvider>);

describe('WidgetListRow', () => {
  it('renders a link carrying the id when href is given', () => {
    renderRow(<WidgetListRow id='visit-row' primary='สมหมาย รักบ้าน' secondary='ม.1/1' href='/apps/admin/reports/visit' />);

    const link = screen.getByRole('link', { name: 'สมหมาย รักบ้าน ม.1/1' });

    expect(link).toHaveAttribute('id', 'visit-row');
    expect(link).toHaveAttribute('href', '/apps/admin/reports/visit');
  });

  it('renders no link without href and keeps the row id on the list item', () => {
    renderRow(<WidgetListRow id='plain-row' primary='สมหมาย รักบ้าน' secondary='ม.1/1' />);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(document.getElementById('plain-row')).not.toBeNull();
    expect(screen.getByText('สมหมาย รักบ้าน')).toBeInTheDocument();
    expect(screen.getByText('ม.1/1')).toBeInTheDocument();
  });

  it('renders the badge and trailing content', () => {
    renderRow(
      <WidgetListRow
        id='full-row'
        primary='สมชาย ใจดี'
        secondary='แผนกวิชาทั่วไป'
        badge={<span>ป้ายสถานะ</span>}
        trailing={<span>ล่าสุด 28 ธ.ค. 2569</span>}
      />,
    );

    expect(screen.getByText('ป้ายสถานะ')).toBeInTheDocument();
    expect(screen.getByText('ล่าสุด 28 ธ.ค. 2569')).toBeInTheDocument();
  });
});
