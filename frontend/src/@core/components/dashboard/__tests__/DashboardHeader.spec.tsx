import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import type { ReactElement, ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import DashboardHeader from '../DashboardHeader';

const renderHeader = (ui: ReactElement) => render(<ThemeProvider theme={appTheme}>{ui}</ThemeProvider>);

const action = (label: string): ReactNode => <button type='button'>{label}</button>;

describe('DashboardHeader', () => {
  it('renders exactly one h1 with the title', () => {
    const { container } = renderHeader(<DashboardHeader title='สวัสดีผู้ดูแลระบบ' />);

    expect(container.querySelectorAll('h1')).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: 'สวัสดีผู้ดูแลระบบ' })).toBeInTheDocument();
  });

  it('joins truthy description parts with separators and drops false, null and empty parts', () => {
    const { container } = renderHeader(
      <DashboardHeader
        title='สวัสดี'
        description={['วันอังคาร', false, '1 ถึง 28 ธันวาคม', null, '', 'ปีการศึกษา 2569']}
      />,
    );

    const paragraph = container.querySelector('p');

    expect(paragraph?.textContent).toBe('วันอังคาร 1 ถึง 28 ธันวาคม ปีการศึกษา 2569');
    expect(container.textContent).not.toContain('false');
  });

  it('does not render a description paragraph when no part is truthy', () => {
    const { container } = renderHeader(<DashboardHeader title='สวัสดี' description={[false, null, '']} />);

    expect(container.querySelector('p')).toBeNull();
  });

  it('renders actions and the id title suffix', () => {
    renderHeader(
      <DashboardHeader
        id='admin-home-header'
        title='สวัสดี'
        description={['วันนี้']}
        actions={action('รายงานเสาธงรายวัน')}
      />,
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveAttribute('id', 'admin-home-header-title');
    expect(screen.getByRole('button', { name: 'รายงานเสาธงรายวัน' })).toBeInTheDocument();
  });

  it('renders no header element for actions when actions are absent', () => {
    renderHeader(<DashboardHeader title='สวัสดี' />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
