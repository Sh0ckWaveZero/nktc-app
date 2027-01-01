import { useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ThaiDatePicker from '../ThaiDatePicker';

/** Types the digits into the sections, starting at the given one. */
const typeDate = async (start: Date | null, digits: string, firstSection = 0) => {
  const onChange = vi.fn();
  const Field = () => {
    const [value, setValue] = useState<Date | null>(start);
    return (
      <ThaiDatePicker
        label='วันที่'
        value={value}
        onChange={(next) => {
          onChange(next);
          setValue(next);
        }}
      />
    );
  };
  render(<Field />);
  act(() => screen.getAllByRole('spinbutton')[firstSection].focus());
  for (const digit of digits) {
    const section = document.activeElement as HTMLElement;
    section.textContent = digit;
    fireEvent.input(section);
    await act(() => new Promise((resolve) => setTimeout(resolve, 5)));
  }
  return onChange.mock.lastCall?.[0] as Date;
};

describe('ThaiDatePicker', () => {
  it('takes a whole Buddhist date from the keyboard', async () => {
    const date = await typeDate(null, '18052569');
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2026, 4, 18]);
  });

  it('replaces the year of a date that is already set', async () => {
    const date = await typeDate(new Date(2026, 4, 18), '2570', 2);
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2027, 4, 18]);
  });

  it('keeps 29 February while its leap year is being typed', async () => {
    const date = await typeDate(null, '29022567');
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2024, 1, 29]);
  });
});
