import { ThemeProvider } from '@mui/material/styles';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { appTheme } from '@/@core/theme/__tests__/fixtures';
import { buildAbilityFor } from '@/configs/acl';
import AbilityContext from '@/layouts/components/acl/AbilityContext';

import type { CheckInRow } from '../CheckInStatusGrid';
import StudentName from '../StudentName';
import { hasUnsavedCheckIn } from '../unsaved-check-in';

const createRow = (isLocked: boolean): CheckInRow => ({
  id: 's-1',
  studentId: '68001',
  fullName: 'นายสมชาย ใจดี',
  avatar: {},
  isLocked,
});

const renderName = (isLocked: boolean, checkedIds: Record<string, ReadonlySet<string>>) => {
  const row = createRow(isLocked);
  render(
    <ThemeProvider theme={appTheme}>
      <AbilityContext.Provider value={buildAbilityFor('Teacher', 'all')}>
        <StudentName row={row} hasUnsavedWork={hasUnsavedCheckIn([row], checkedIds)} />
      </AbilityContext.Provider>
    </ThemeProvider>,
  );
  return screen.getByRole('link');
};

describe('StudentName in attendance', () => {
  it('opens the profile in the same tab before anyone is ticked', () => {
    expect(renderName(false, { present: new Set() })).not.toHaveAttribute('target');
  });

  it('opens a new tab while ticked attendance is not saved', () => {
    expect(renderName(false, { present: new Set(['s-1']) })).toHaveAttribute('target', '_blank');
  });

  it('opens the same tab once the attendance is saved', () => {
    expect(renderName(true, { present: new Set(['s-1']) })).not.toHaveAttribute('target');
  });
});
