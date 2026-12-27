import type { TargetAndTransition, Transition } from 'motion/react';

const CARD_EXIT_DURATION_SECONDS = 0.2;
const CARD_ENTER_DURATION_SECONDS = 0.3;
const CARD_LAYOUT_DURATION_SECONDS = 0.42;
const CARD_ENTER_OFFSET_PX = 8;
const CARD_EXIT_OFFSET_PX = -6;
const CARD_ENTER_STAGGER_SECONDS = 0.04;
const MAX_CARD_STAGGER_SECONDS = 0.08;
const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_IN = [0.7, 0, 0.84, 0] as const;

const EXIT_TRANSITION: Transition = { duration: CARD_EXIT_DURATION_SECONDS, ease: EASE_IN };

interface CardMotionOptions {
  shouldReduceMotion: boolean | null;
  exit: TargetAndTransition;
}

const getCardMotion = ({ shouldReduceMotion, exit }: CardMotionOptions) => ({
  initial: shouldReduceMotion ? (false as const) : { opacity: 0, y: CARD_ENTER_OFFSET_PX },
  animate: { opacity: 1, y: 0 },
  exit: shouldReduceMotion ? undefined : { ...exit, transition: EXIT_TRANSITION },
  transition: { duration: shouldReduceMotion ? 0 : CARD_ENTER_DURATION_SECONDS, ease: EASE_OUT } as Transition,
});

/** Rises in and leaves upwards. */
export const getSlidingCardMotion = (shouldReduceMotion: boolean | null) =>
  getCardMotion({ shouldReduceMotion, exit: { opacity: 0, y: CARD_EXIT_OFFSET_PX } });

/** Rises in and fades out in place. */
export const getFadingCardMotion = (shouldReduceMotion: boolean | null) =>
  getCardMotion({ shouldReduceMotion, exit: { opacity: 0 } });

/** A sliding card in a list: enters just after the card above it and glides when the list reflows. */
export const getListCardMotion = (shouldReduceMotion: boolean | null, index: number) => {
  if (shouldReduceMotion) return { ...getSlidingCardMotion(true), layout: false as const };

  const enter: Transition = {
    duration: CARD_ENTER_DURATION_SECONDS,
    delay: Math.min(index * CARD_ENTER_STAGGER_SECONDS, MAX_CARD_STAGGER_SECONDS),
    ease: EASE_OUT,
  };

  return {
    ...getSlidingCardMotion(false),
    layout: 'position' as const,
    transition: {
      layout: { duration: CARD_LAYOUT_DURATION_SECONDS, ease: EASE_OUT },
      opacity: enter,
      y: enter,
    } as Transition,
  };
};
