import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { describe, expect, it } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import WidgetValue from '../WidgetValue';

const renderValue = (ui: Parameters<typeof render>[0]) =>
  render(<ThemeProvider theme={appTheme}>{ui}</ThemeProvider>);

describe('WidgetValue', () => {
  it('renders the value with the metric variant by default', () => {
    renderValue(<WidgetValue value='83.5%' />);

    expect(screen.getByText('83.5%')).toHaveClass('MuiTypography-metric');
  });

  it('renders the unit next to the value and the caption below', () => {
    renderValue(<WidgetValue value='83.5%' unit='คน' caption='40 จาก 48 คน' />);

    expect(screen.getByText('คน')).toBeInTheDocument();
    expect(screen.getByText('40 จาก 48 คน')).toBeInTheDocument();
  });

  it('omits the unit and caption when they are not given', () => {
    renderValue(<WidgetValue value='83.5%' />);

    expect(screen.queryByText('คน')).not.toBeInTheDocument();
    expect(screen.getByText('83.5%').parentElement?.childElementCount).toBe(1);
  });

  it('uses the h3 variant for the compact size', () => {
    renderValue(<WidgetValue value='17 คน' size='md' />);

    expect(screen.getByText('17 คน')).toHaveClass('MuiTypography-h3');
  });
});
