import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AcademicYearSwitcher from '../academic-year-switcher';

const scope = vi.hoisted(() => ({
  academicYear: 2569,
  activeAcademicYear: 2569,
  years: [{ academicYear: 2569 }, { academicYear: 2568 }],
  selectYear: vi.fn(),
}));
vi.mock('@/context/academic-year-context', () => ({ useAcademicYear: () => scope }));

const chooseYear = (year: number) => {
  fireEvent.click(screen.getByRole('button', { name: /^ปี \d+ เปลี่ยนปีการศึกษา$/ }));
  fireEvent.click(screen.getByRole('menuitemradio', { name: new RegExp(String(year)) }));
};

describe('AcademicYearSwitcher', () => {
  beforeEach(() => {
    scope.selectYear.mockClear();
    scope.academicYear = 2569;
  });

  it('opens a past year', () => {
    render(<AcademicYearSwitcher />);
    chooseYear(2568);
    expect(scope.selectYear).toHaveBeenCalledWith(2568);
  });

  it('follows the active year again when it is chosen', () => {
    scope.academicYear = 2568;
    render(<AcademicYearSwitcher />);
    chooseYear(2569);
    expect(scope.selectYear).toHaveBeenCalledWith(null);
  });
});
