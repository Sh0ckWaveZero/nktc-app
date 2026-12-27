import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ActivityTable from '../activity-check-in/TableCollapsible';
import CheckInTable from '../check-in/TableCollapsible';

const classroom = (id: string, levelName: string, present: number, absent: number) => ({
  id,
  name: id,
  level: { levelName },
  present,
  absent,
  leave: 0,
  late: 0,
  internship: 0,
  total: present + absent,
});

const classrooms = [classroom('a', 'ปวช.', 15, 5), classroom('b', 'ปวช.', 15, 5), classroom('c', 'ปวส.', 10, 0)];

describe('level totals', () => {
  it.each([
    ['check-in', CheckInTable],
    ['activity check-in', ActivityTable],
  ])('should divide by the students in that level for the %s report', (_name, Table) => {
    render(<Table values={classrooms as never} />);

    expect(screen.getByText('75.00')).toBeTruthy();
    expect(screen.getByText('25.00')).toBeTruthy();
    expect(screen.getByText('100.00')).toBeTruthy();
  });
});
