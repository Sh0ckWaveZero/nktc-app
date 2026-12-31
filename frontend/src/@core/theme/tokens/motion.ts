/** Shared motion durations (ms), easing curves, and CSS transition shorthands. */
export const MOTION_DURATION = {
  instant: 120,
  fast: 160,
  base: 220,
  slow: 320,
} as const;

export const MOTION_EASING = {
  /** Calm deceleration curve inspired by affectUI for entering and state-change transitions. */
  standard: 'cubic-bezier(0.22, 0.61, 0.36, 1)',
  /** Crisp acceleration curve for exiting overlays and menus. */
  exit: 'cubic-bezier(0.4, 0, 1, 1)',
  /** Slightly stronger settle for layout and drawer movement. */
  emphasized: 'cubic-bezier(0.16, 1, 0.3, 1)',
} as const;

export const MOTION_TRANSITION = {
  control: `${MOTION_DURATION.fast}ms ${MOTION_EASING.standard}`,
  surface: `${MOTION_DURATION.base}ms ${MOTION_EASING.standard}`,
} as const;
