import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import OtpInput from '../otp-input';

const onChange = vi.fn<(value: string) => void>();

const Harness = ({ initial = '' }: { initial?: string }) => {
  const [value, setValue] = useState(initial);

  return (
    <OtpInput
      autoFocus
      label=''
      helperText=''
      value={value}
      onChange={(next) => {
        onChange(next);
        setValue(next);
      }}
    />
  );
};

const cell = (position: number) => screen.getByRole('textbox', { name: `รหัสยืนยัน หลักที่ ${position}` });

const setup = (initial?: string) => {
  onChange.mockClear();
  render(<Harness initial={initial} />);
};

describe('OtpInput', () => {
  it('focuses the first cell and moves forward while typing', () => {
    setup();
    expect(cell(1)).toHaveFocus();

    fireEvent.keyDown(cell(1), { key: '4' });
    expect(onChange).toHaveBeenLastCalledWith('4');
    expect(cell(2)).toHaveFocus();

    fireEvent.change(cell(2), { target: { value: '7' } });
    expect(onChange).toHaveBeenLastCalledWith('47');
    expect(cell(3)).toHaveFocus();
  });

  it('reports a pasted code once and focuses the last cell', () => {
    setup();
    fireEvent.paste(cell(3), { clipboardData: { getData: () => '123 456' } });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('123456');
    expect(cell(6)).toHaveFocus();
  });

  it('fills every cell when the browser autofills the first one', () => {
    setup();
    fireEvent.change(cell(1), { target: { value: '987654' } });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('987654');
    expect(cell(6)).toHaveFocus();
  });

  it('clears the current digit, then the previous one, with Backspace', () => {
    setup('12');
    fireEvent.focus(cell(3));
    fireEvent.keyDown(cell(3), { key: 'Backspace' });
    expect(onChange).toHaveBeenLastCalledWith('1');
    expect(cell(2)).toHaveFocus();

    fireEvent.keyDown(cell(1), { key: 'Backspace' });
    expect(onChange).toHaveBeenLastCalledWith('');
  });

  it('moves with the arrow, Home and End keys', () => {
    setup('123456');
    fireEvent.keyDown(cell(1), { key: 'End' });
    expect(cell(6)).toHaveFocus();
    fireEvent.keyDown(cell(6), { key: 'ArrowLeft' });
    expect(cell(5)).toHaveFocus();
    fireEvent.keyDown(cell(5), { key: 'ArrowRight' });
    expect(cell(6)).toHaveFocus();
    fireEvent.keyDown(cell(6), { key: 'Home' });
    expect(cell(1)).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('replaces a digit of a full code only in the cell opened for editing', () => {
    setup('123456');
    fireEvent.change(cell(3), { target: { value: '39' } });
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.pointerDown(cell(3));
    fireEvent.change(cell(3), { target: { value: '39' } });
    expect(onChange).toHaveBeenLastCalledWith('129456');
    expect(cell(4)).toHaveFocus();
  });

  it('sends a tap on a later empty cell to the first empty one', () => {
    setup('12');
    fireEvent.pointerDown(cell(5));
    expect(cell(3)).toHaveFocus();
  });
});
