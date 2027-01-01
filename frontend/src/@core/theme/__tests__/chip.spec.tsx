import { render, screen } from '@testing-library/react';
import Chip from '@mui/material/Chip';
import { ThemeProvider } from '@mui/material/styles';
import { describe, expect, it } from 'vitest';
import createAppTheme from '../createAppTheme';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { themeSettings } from './fixtures';

describe.each(['light', 'dark'] as const)('%s status chips', (mode) => {
  it('renders readable semantic warning and error chips with the control radius', () => {
    const theme = createAppTheme(themeSettings(mode));
    const rootStyles = theme.components?.MuiChip?.styleOverrides?.root as Record<string, unknown>;
    const { container } = render(
      <ThemeProvider theme={theme}>
        <Chip label='ยังไม่ใช้งาน' color='warning' size='small' />
        <Chip label='มีการใช้งาน' color='success' size='small' />
        <Chip label='ต้องติดตาม' color='error' size='small' />
      </ThemeProvider>,
    );

    expect(rootStyles.borderRadius).toBe(SHAPE_TOKENS.control);
    expect(screen.getByText('ยังไม่ใช้งาน')).toBeInTheDocument();
    expect(screen.getByText('มีการใช้งาน')).toBeInTheDocument();
    expect(screen.getByText('ต้องติดตาม')).toBeInTheDocument();
    expect(container.querySelectorAll('.MuiChip-colorWarning, .MuiChip-colorSuccess, .MuiChip-colorError')).toHaveLength(3);
    expect(theme.palette.warning.contrastText).toBe('#FFFFFF');
    expect(theme.palette.success.contrastText).toBe('#FFFFFF');
    expect(theme.palette.error.contrastText).toBe('#FFFFFF');
  });
});
