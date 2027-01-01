import { describe, expect, it } from 'vitest';

import { getFillHeight } from '../use-fill-height';

/** A 900px screen with the table 240px down, 16px of page padding and a 60px footer under the content. */
const PAGE = {
  viewportHeight: 900,
  scrollY: 0,
  table: { top: 240, bottom: 1800 },
  contentBottom: 1800,
  main: { top: 50, bottom: 1816, paddingBottom: 16 },
  pageBottom: 1876,
};

describe('getFillHeight', () => {
  it('leaves room for what is above and below the table', () => {
    expect(getFillHeight(PAGE)).toBe(900 - 240 - 16 - 60);
  });

  it('gives the same height when the page is scrolled', () => {
    const scrolled = {
      ...PAGE,
      scrollY: 100,
      table: { top: 140, bottom: 1700 },
      contentBottom: 1700,
      main: { top: -50, bottom: 1716, paddingBottom: 16 },
      pageBottom: 1776,
    };

    expect(getFillHeight(scrolled)).toBe(getFillHeight(PAGE));
  });

  it('keeps content under the table on the screen', () => {
    const withButton = { ...PAGE, contentBottom: 1840, main: { ...PAGE.main, bottom: 1856 }, pageBottom: 1916 };

    expect(getFillHeight(withButton)).toBe(900 - 240 - 40 - 16 - 60);
  });

  it('sets no limit when a short screen leaves too little room', () => {
    expect(getFillHeight({ ...PAGE, viewportHeight: 600 })).toBeUndefined();
  });
});
