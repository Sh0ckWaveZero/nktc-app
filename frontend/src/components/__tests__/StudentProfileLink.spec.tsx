import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { buildAbilityFor } from '@/configs/acl';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import StudentProfileLink from '../StudentProfileLink';

const renderLink = (role: string, props: { studentKey?: string; newTab?: boolean }) => {
  const onRowClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
  render(
    <AbilityContext.Provider value={buildAbilityFor(role, 'all')}>
      <div onClick={onRowClick}>
        <StudentProfileLink {...props}>
          <span data-student-name>สมชาย ใจดี</span>
        </StudentProfileLink>
      </div>
    </AbilityContext.Provider>,
  );

  return onRowClick;
};

describe('StudentProfileLink', () => {
  it.each(['Admin', 'Teacher'])('opens the profile for %s without clicking the row', (role) => {
    const onRowClick = renderLink(role, { studentKey: 's-1' });
    const link = screen.getByRole('link', { name: 'สมชาย ใจดี' });

    expect(link).toHaveAttribute('href', '/apps/student/view/s-1');
    expect(link).not.toHaveAttribute('target');
    link.addEventListener('click', (event) => event.preventDefault());
    fireEvent.click(link);

    expect(onRowClick).not.toHaveBeenCalled();
  });

  it('opens a new tab where leaving the page would lose work', () => {
    renderLink('Teacher', { studentKey: 's-1', newTab: true });

    expect(screen.getByRole('link')).toHaveAttribute('target', '_blank');
  });

  it.each([
    ['a student, who may not open profiles', 'Student', 's-1'],
    ['a row without the id of its student', 'Teacher', undefined],
  ])('shows only the name for %s', (_case, role, studentKey) => {
    renderLink(role, { studentKey });

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('สมชาย ใจดี')).toBeInTheDocument();
  });
});
