/** Shared heights keep the header and its responsive content on the same baseline. */
export const APP_BAR_HEIGHT = { desktop: 44, mobile: 48 } as const;
export const HORIZONTAL_NAV_HEIGHT = { desktop: 40, mobile: 44 } as const;
export const CONTENT_MAX_WIDTH = 1440;

/** Side padding of the page content in spacing units. The app bar and the footer use it too, so their edges line up. */
export const CONTENT_GUTTER = { mobile: 3, desktop: 4 } as const;
