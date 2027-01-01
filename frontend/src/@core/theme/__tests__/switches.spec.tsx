import Switch from '@mui/material/Switch';
import { ThemeProvider } from '@mui/material/styles';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { appTheme } from './fixtures';

const getParts = (size: 'small' | 'medium') => {
  const { container } = render(
    <ThemeProvider theme={appTheme}>
      <Switch id='switch' size={size} defaultChecked />
    </ThemeProvider>,
  );
  const getStyle = (part: string) => window.getComputedStyle(container.querySelector(`.MuiSwitch-${part}`)!);

  return { root: getStyle('root'), thumb: getStyle('thumb'), track: getStyle('track') };
};

describe('switch', () => {
  it.each(['small', 'medium'] as const)('keeps the thumb inside the track at size %s', (size) => {
    const { root, thumb, track } = getParts(size);
    const trackHeight = parseFloat(root.height) - parseFloat(root.paddingTop) * 2;

    expect(parseFloat(thumb.height)).toBe(trackHeight - 2);
    expect(parseFloat(track.borderRadius)).toBe(trackHeight / 2);
    expect(track.opacity).toBe('1');
  });
});
