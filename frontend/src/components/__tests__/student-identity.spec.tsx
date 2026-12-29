import { ThemeProvider } from '@mui/material/styles';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { buildAbilityFor } from '@/configs/acl';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import StudentIdentity from '../student-identity';

it('links by internal key and shows a single prefix on the student code', () => {
  render(
    <ThemeProvider theme={appTheme}>
      {' '}
      <AbilityContext.Provider value={buildAbilityFor('Teacher', 'all')}>
        <StudentIdentity fullName='นายสมชาย ใจดี' studentId='@0012' studentKey='student-key' newTab />
      </AbilityContext.Provider>
    </ThemeProvider>,
  );
  expect(screen.getByText('นายสมชาย ใจดี')).toBeInTheDocument();
  expect(screen.getByText('@0012')).toBeInTheDocument();
  expect(screen.getByRole('link')).toHaveAttribute('href', '/apps/student/view/student-key');
  expect(screen.getByRole('link')).toHaveAttribute('target', '_blank');
});

it('shows the code and status without a link when the row has no student key', () => {
  render(
    <ThemeProvider theme={appTheme}>
      <StudentIdentity fullName='สมชาย ใจดี' studentId='0012' status={<span>จบการศึกษา</span>} />
    </ThemeProvider>,
  );
  expect(screen.getByText('@0012')).toBeInTheDocument();
  expect(screen.getByText('จบการศึกษา')).toBeInTheDocument();
  expect(screen.queryByRole('link')).toBeNull();
});
