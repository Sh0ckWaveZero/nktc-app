import { useLayoutEffect, useRef, useState } from 'react';

/** Below this the rows would show through a slot, so the page scrolls instead. Fits the header, five rows and the pager. */
const MIN_TABLE_HEIGHT = 400;

interface Edges {
  top: number;
  bottom: number;
}

interface Measurements {
  viewportHeight: number;
  /** How far the page is scrolled. */
  scrollY: number;
  table: Edges;
  /** Where the last thing in the page content ends. */
  contentBottom: number;
  main: Edges & { paddingBottom: number };
  /** Where the frame around the content, footer included, ends. */
  pageBottom: number;
}

/** The height that lets the page end at the bottom of the screen, or undefined when too little is left for a table. */
export const getFillHeight = (measured: Measurements): number | undefined => {
  const { viewportHeight, scrollY, table, contentBottom, main, pageBottom } = measured;
  const above = table.top + scrollY;
  const below = Math.max(0, contentBottom - table.bottom) + main.paddingBottom + (pageBottom - main.bottom);
  const height = Math.floor(viewportHeight - above - below);

  return height >= MIN_TABLE_HEIGHT ? height : undefined;
};

/** Measures how tall a table may get before the page has to scroll, and measures again when the page changes size. */
const useFillHeight = (enabled: boolean) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [maxHeight, setMaxHeight] = useState<number>();

  useLayoutEffect(() => {
    const table = ref.current;
    const main = table?.closest('main');
    if (!enabled || !table || !main) return;
    const page = main.closest('.layout-wrapper') ?? main;

    const measure = () => {
      const contentBottoms = Array.from(main.children, (child) => child.getBoundingClientRect().bottom);
      const pageStyle = window.getComputedStyle(page);
      setMaxHeight(
        getFillHeight({
          viewportHeight: window.innerHeight,
          scrollY: window.scrollY,
          table: table.getBoundingClientRect(),
          contentBottom: Math.max(...contentBottoms),
          main: {
            top: main.getBoundingClientRect().top,
            bottom: main.getBoundingClientRect().bottom,
            paddingBottom: parseFloat(window.getComputedStyle(main).paddingBottom) || 0,
          },
          pageBottom: page.getBoundingClientRect().bottom + (parseFloat(pageStyle.marginBottom) || 0),
        }),
      );
    };

    measure();
    // Filters that wrap and notices that appear above the table move it without resizing the window.
    const observer = new window.ResizeObserver(measure);
    observer.observe(main);
    Array.from(main.children).forEach((child) => observer.observe(child));
    window.addEventListener('resize', measure);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [enabled]);

  return { ref, maxHeight: enabled ? maxHeight : undefined };
};

export default useFillHeight;
