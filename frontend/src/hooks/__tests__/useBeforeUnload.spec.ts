import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useBeforeUnload } from '../useBeforeUnload';

const dispatchBeforeUnload = () => {
  const event = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(event);
  return event;
};

describe('useBeforeUnload', () => {
  it('prevents unload only while shouldWarn is true', () => {
    const { rerender, unmount } = renderHook(({ warn }) => useBeforeUnload(warn), {
      initialProps: { warn: false },
    });

    expect(dispatchBeforeUnload().defaultPrevented).toBe(false);

    rerender({ warn: true });
    expect(dispatchBeforeUnload().defaultPrevented).toBe(true);

    rerender({ warn: false });
    expect(dispatchBeforeUnload().defaultPrevented).toBe(false);

    rerender({ warn: true });
    unmount();
    expect(dispatchBeforeUnload().defaultPrevented).toBe(false);
  });
});
