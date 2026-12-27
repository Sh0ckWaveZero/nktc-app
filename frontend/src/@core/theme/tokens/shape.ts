/* Hallmark · pre-emit critique: P5 H5 E5 S5 R5 V4 */

/** `ThemeComponent` sets the variables from the corner radius the user picked. */
const SHAPE_TOKENS = {
  compact: '4px',
  control: 'var(--shape-control, 6px)',
  surface: 'var(--shape-surface, 8px)',
  inset: '4px',
  full: '9999px',
  circle: '50%',
} as const;

export default SHAPE_TOKENS;
