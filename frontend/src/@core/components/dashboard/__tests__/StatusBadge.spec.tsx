import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { describe, expect, it } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import StatusBadge from '../StatusBadge';

const renderBadge = (ui: Parameters<typeof render>[0]) => render(<ThemeProvider theme={appTheme}>{ui}</ThemeProvider>);

describe('StatusBadge', () => {
  it('renders the label with the given id', () => {
    renderBadge(<StatusBadge id='follow-up-count' tone='error' label='8 คน' />);

    expect(screen.getByText('8 คน')).toBeInTheDocument();
    expect(document.getElementById('follow-up-count')).not.toBeNull();
  });

  it('renders the status icon as aria-hidden decoration', () => {
    const { container } = renderBadge(<StatusBadge tone='success' label='ครบทุกคนแล้ว' />);

    expect(screen.getByText('ครบทุกคนแล้ว')).toBeInTheDocument();
    expect(container.querySelector('span[aria-hidden="true"] svg')).not.toBeNull();
  });

  it('renders the neutral tone', () => {
    renderBadge(<StatusBadge tone='neutral' label='ระงับ' />);

    expect(screen.getByText('ระงับ')).toBeInTheDocument();
  });
});
