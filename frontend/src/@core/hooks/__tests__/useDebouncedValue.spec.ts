import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDebouncedValue } from '../useDebouncedValue';

const DELAY = 300;

const renderDebounced = () =>
  renderHook(({ value }: { value: string }) => useDebouncedValue(value, DELAY), { initialProps: { value: 'แรก' } });

describe('useDebouncedValue', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should return the first value at once', () => {
    const { result } = renderDebounced();

    expect(result.current).toBe('แรก');
  });

  it('should wait for the value to stop changing', () => {
    const { result, rerender } = renderDebounced();

    rerender({ value: 'สอง' });
    act(() => vi.advanceTimersByTime(DELAY - 1));
    expect(result.current).toBe('แรก');

    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe('สอง');
  });

  it('should report only the last value when the value keeps changing', () => {
    const { result, rerender } = renderDebounced();

    rerender({ value: 'สอง' });
    act(() => vi.advanceTimersByTime(DELAY / 2));
    rerender({ value: 'สาม' });
    act(() => vi.advanceTimersByTime(DELAY / 2));
    expect(result.current).toBe('แรก');

    act(() => vi.advanceTimersByTime(DELAY / 2));
    expect(result.current).toBe('สาม');
  });

  it('should not change after the component unmounts', () => {
    const onRender = vi.fn();
    const { rerender, unmount } = renderHook(
      ({ value }: { value: string }) => {
        onRender(useDebouncedValue(value, DELAY));

        return null;
      },
      { initialProps: { value: 'แรก' } },
    );

    rerender({ value: 'สอง' });
    const rendersBeforeUnmount = onRender.mock.calls.length;

    unmount();
    act(() => vi.advanceTimersByTime(DELAY));

    expect(onRender.mock.calls.length).toBe(rendersBeforeUnmount);
  });
});
