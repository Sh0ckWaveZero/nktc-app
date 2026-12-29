import Checkbox from '@mui/material/Checkbox';
import { ThemeProvider } from '@mui/material/styles';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { appTheme } from './fixtures';

const renderBox = (props: React.ComponentProps<typeof Checkbox>) => {
  const { container } = render(
    <ThemeProvider theme={appTheme}>
      <Checkbox {...props} />
    </ThemeProvider>,
  );
  return container.querySelector('.app-checkbox-box') as HTMLElement;
};

const toRgb = (color: string) => {
  const probe = document.createElement('i');
  probe.style.color = color;
  return probe.style.color;
};

describe('checkbox', () => {
  it('draws an empty 16px box when it is not ticked', () => {
    const box = renderBox({ checked: false });

    expect(window.getComputedStyle(box).width).toBe('16px');
    expect(box.querySelector('svg')).toBeNull();
  });

  it.each(['primary', 'success', 'error'] as const)('fills the box with %s when it is ticked', (color) => {
    const box = renderBox({ checked: true, color });

    expect(window.getComputedStyle(box).backgroundColor).toBe(toRgb(appTheme.palette[color].main));
    expect(box.querySelector('svg')).not.toBeNull();
  });

  it('shows a dash when only some rows are ticked', () => {
    const box = renderBox({ checked: false, indeterminate: true });

    expect(window.getComputedStyle(box).backgroundColor).toBe(toRgb(appTheme.palette.primary.main));
    expect(box.querySelector('.lucide-minus')).not.toBeNull();
  });
});
