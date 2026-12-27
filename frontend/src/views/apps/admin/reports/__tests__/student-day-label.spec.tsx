import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ActivityTable from '../activity-check-in/TableCollapsible';
import CheckInTable from '../check-in/TableCollapsible';

describe('report total column', () => {
  it.each([
    ['check-in', CheckInTable],
    ['activity', ActivityTable],
  ])('should show the unit as the last column of the %s report', (_name, Table) => {
    render(<Table values={[]} totalLabel='รวม (วันเรียน)' />);

    expect(screen.getAllByRole('columnheader').at(-1)?.textContent).toBe('รวม (วันเรียน)');
  });
});
