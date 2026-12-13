import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import InfiniteScrollTrigger from '../InfiniteScrollTrigger';

type IntersectionCallback = (entries: Array<{ isIntersecting: boolean }>) => void;

type ObserverInstance = {
  callback: IntersectionCallback;
  observe: ReturnType<typeof vi.fn>;
  disconnect: ReturnType<typeof vi.fn>;
};

let instances: ObserverInstance[];

class FakeIntersectionObserver {
  callback: IntersectionCallback;
  observe = vi.fn();
  disconnect = vi.fn();
  unobserve = vi.fn();

  constructor(callback: IntersectionCallback) {
    this.callback = callback;
    instances.push(this);
  }

  takeRecords() {
    return [];
  }
}

const reportIntersection = (index: number, isIntersecting: boolean) => {
  act(() => instances[index].callback([{ isIntersecting }]));
};

describe('InfiniteScrollTrigger', () => {
  beforeEach(() => {
    instances = [];
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should load more when the trigger comes into view', () => {
    const onLoadMore = vi.fn();

    render(<InfiniteScrollTrigger onLoadMore={onLoadMore} itemCount={10} />);
    reportIntersection(0, true);

    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it('should not load more while the trigger is out of view', () => {
    const onLoadMore = vi.fn();

    render(<InfiniteScrollTrigger onLoadMore={onLoadMore} itemCount={10} />);
    reportIntersection(0, false);

    expect(onLoadMore).not.toHaveBeenCalled();
  });

  it('should observe again after a page is added', () => {
    const onLoadMore = vi.fn();
    const { rerender } = render(<InfiniteScrollTrigger onLoadMore={onLoadMore} itemCount={10} />);

    rerender(<InfiniteScrollTrigger onLoadMore={onLoadMore} itemCount={20} />);

    expect(instances).toHaveLength(2);
    expect(instances[0].disconnect).toHaveBeenCalled();
    expect(instances[1].observe).toHaveBeenCalledTimes(1);

    reportIntersection(1, true);

    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it('should keep the observer when the page count does not change', () => {
    const onLoadMore = vi.fn();
    const { rerender } = render(<InfiniteScrollTrigger onLoadMore={onLoadMore} itemCount={10} />);

    rerender(<InfiniteScrollTrigger onLoadMore={onLoadMore} itemCount={10} />);

    expect(instances).toHaveLength(1);
  });
});
