import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import IconifyIcon from '..';
import { CogOutline, HumanMaleBoard } from '../lucide';

describe('Lucide icon adapter', () => {
  it('keeps Lucide icons outlined in computed styles', () => {
    const { container } = render(<CogOutline />);
    const svg = container.querySelector('svg');

    expect(svg).not.toBeNull();
    expect(window.getComputedStyle(svg!).fill).toBe('none');
    expect(window.getComputedStyle(svg!).stroke).toBe('currentColor');
  });

  it('allows a caller sx override for fill', () => {
    const { container } = render(<CogOutline sx={{ fill: 'red' }} />);
    const svg = container.querySelector('svg');

    expect(svg).not.toBeNull();
    expect(window.getComputedStyle(svg!).fill).toBe('red');
  });

  it('renders Lucide components passed through the shared icon adapter', () => {
    const { container } = render(<IconifyIcon icon={HumanMaleBoard} />);

    expect(container.querySelector('svg')).not.toBeNull();
    expect(container.querySelector('svg')?.querySelectorAll('path').length).toBeGreaterThan(0);
  });
});
