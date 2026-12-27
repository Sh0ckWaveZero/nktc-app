import { useRef, useState, type ClipboardEvent, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react';

interface UseOtpInputOptions {
  value: string;
  length: number;
  onChange: (value: string) => void;
}

const onlyDigits = (text: string) => text.replace(/\D/g, '');

/** The digit typed into a cell, or null when the text is a whole code from autofill. */
const getTypedDigit = (numericValue: string, currentDigit: string): string | null => {
  if (numericValue.length === 1) return numericValue;
  if (numericValue.length === 2 && numericValue[0] === currentDigit) return numericValue[1];
  return null;
};

/** Editing, focus and caret behaviour of a one-time code split over single-digit cells. */
export const useOtpInput = ({ value, length, onChange }: UseOtpInputOptions) => {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const cellRefs = useRef<Array<HTMLDivElement | null>>([]);
  const editingAt = useRef<number | null>(null);
  const [cleared, setCleared] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [caretX, setCaretX] = useState(0);
  const normalizedValue = onlyDigits(value).slice(0, length);
  const digits = Array.from({ length }, (_, index) => normalizedValue[index] || '');

  const focusInput = (index: number) => {
    const nextIndex = Math.min(Math.max(index, 0), length - 1);
    inputRefs.current[nextIndex]?.focus({ preventScroll: true });
  };

  const updateDigits = (startIndex: number, nextValue: string) => {
    const nextDigits = [...digits];
    const numericValue = onlyDigits(nextValue);
    numericValue
      .slice(0, length - startIndex)
      .split('')
      .forEach((digit, offset) => {
        nextDigits[startIndex + offset] = digit;
      });
    setCleared(false);
    onChange(nextDigits.join(''));
    editingAt.current = null;
    focusInput(Math.min(startIndex + numericValue.length, length - 1));
  };

  const setDigit = (index: number, digit: string) => {
    const nextDigits = [...digits];
    nextDigits[index] = digit;
    setCleared(!digit);
    onChange(nextDigits.join(''));
  };

  const handleChange = (index: number, nextValue: string) => {
    const numericValue = onlyDigits(nextValue);
    if (!numericValue) {
      setDigit(index, '');
      return;
    }

    const typed = getTypedDigit(numericValue, digits[index]);

    if (typed === null) {
      updateDigits(index, numericValue);
      return;
    }

    if (digits.every(Boolean) && editingAt.current !== index) return;

    setDigit(index, typed);
    editingAt.current = null;
    if (index < length - 1) focusInput(index + 1);
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (/^[0-9]$/.test(event.key)) {
      event.preventDefault();
      setDigit(index, event.key);
      if (index < length - 1) focusInput(index + 1);
      return;
    }

    if (event.key === 'Backspace') {
      event.preventDefault();
      if (digits[index]) {
        setDigit(index, '');
        return;
      }
      if (index > 0) {
        setDigit(index - 1, '');
        focusInput(index - 1);
      }
      return;
    }

    if (event.key === 'Delete') {
      event.preventDefault();
      setDigit(index, '');
      return;
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      editingAt.current = Math.max(index - 1, 0);
      focusInput(index - 1);
      return;
    }

    if (event.key === 'ArrowRight' && index < length - 1) {
      event.preventDefault();
      editingAt.current = Math.min(index + 1, length - 1);
      focusInput(index + 1);
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      focusInput(0);
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      focusInput(length - 1);
    }
  };

  const handlePaste = (index: number, event: ClipboardEvent<Element>) => {
    event.preventDefault();
    const pastedValue = event.clipboardData.getData('text');
    const numericValue = onlyDigits(pastedValue);
    if (!numericValue) return;
    updateDigits(numericValue.length === length ? 0 : index, pastedValue);
  };

  const handlePointerDown = (index: number, event: PointerEvent<Element>) => {
    const firstEmpty = digits.findIndex((digit) => !digit);
    const target = firstEmpty === -1 ? index : Math.min(index, firstEmpty);
    editingAt.current = target;
    if (target === index) return;
    event.preventDefault();
    focusInput(target);
  };

  const handleRowFocus = (event: FocusEvent<HTMLDivElement>) => {
    const input = event.target as HTMLInputElement;
    const index = inputRefs.current.indexOf(input);
    if (index < 0) return;
    const cell = cellRefs.current[index];
    setFocusedIndex(index);
    if (cell) setCaretX(cell.offsetLeft + cell.offsetWidth / 2 - 1);
  };

  const handleRowBlur = (event: FocusEvent<HTMLDivElement>) => {
    const nextFocus = event.relatedTarget;
    if (nextFocus && event.currentTarget.contains(nextFocus as never)) return;
    setFocusedIndex(null);
  };

  return {
    digits,
    cleared,
    caretX,
    caretVisible: focusedIndex !== null && !digits[focusedIndex],
    registerInput: (index: number, element: HTMLInputElement | null) => {
      inputRefs.current[index] = element;
    },
    registerCell: (index: number, element: HTMLDivElement | null) => {
      cellRefs.current[index] = element;
    },
    handleChange,
    handleKeyDown,
    handlePaste,
    handlePointerDown,
    handleRowFocus,
    handleRowBlur,
  };
};
