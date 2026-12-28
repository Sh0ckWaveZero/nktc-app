import { renderToString } from 'react-dom/server';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import WindowWrapper from './index';

vi.mock('@/hooks/queries/useSystemSettings', () => ({
  useSystemSettings: () => ({ settings: { branding: { logoLight: null, logoDark: null } } }),
}));

describe('WindowWrapper', () => {
  it('renders the loading logo before the window is ready', () => {
    const html: string = renderToString(<WindowWrapper>Content</WindowWrapper>);
    expect(html).toContain('role="status"');
    expect(html).toContain('data-logo-gear');
    expect(html).not.toContain('Content');
  });

  it('shows content immediately after mounting without waiting for an animation cycle', () => {
    render(<WindowWrapper>Content</WindowWrapper>);
    expect(screen.getByText('Content')).toBeTruthy();
    expect(screen.queryByRole('status')).toBeNull();
  });
});
