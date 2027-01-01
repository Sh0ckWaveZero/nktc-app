import Button from '@mui/material/Button';
import { ThemeProvider } from '@mui/material/styles';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { appTheme } from './fixtures';

const toRgb = (color: string) => {
  const probe = document.createElement('i');
  probe.style.color = color;
  return probe.style.color;
};

describe('secondary button', () => {
  it('uses the divider colour for its border instead of the text colour', () => {
    render(
      <ThemeProvider theme={appTheme}>
        <Button variant='outlined' color='inherit'>
          ยกเลิก
        </Button>
      </ThemeProvider>,
    );

    const { borderTopColor } = window.getComputedStyle(screen.getByRole('button'));
    expect(toRgb(borderTopColor)).toBe(toRgb(appTheme.palette.divider));
  });
});
