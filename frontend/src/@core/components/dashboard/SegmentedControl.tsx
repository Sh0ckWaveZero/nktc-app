'use client';

import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { FONT_WEIGHTS, MOTION_TRANSITION, TYPE_SCALE } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  id: string;
}

interface SegmentedControlProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: SegmentedOption<T>[];
  'aria-label': string;
}

interface PillRect {
  left: number;
  width: number;
}

const SegmentedControl = <T extends string,>({
  value,
  onChange,
  options,
  'aria-label': ariaLabel,
}: SegmentedControlProps<T>) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [pill, setPill] = useState<PillRect | null>(null);

  const measureActive = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const active = track.querySelector<HTMLElement>('.Mui-selected');
    if (!active || active.offsetWidth === 0) {
      setPill(null);
      return;
    }
    const trackRect = track.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    const next = {
      left: activeRect.left - trackRect.left + track.scrollLeft,
      width: activeRect.width,
    };
    setPill((prev) => (prev && prev.left === next.left && prev.width === next.width ? prev : next));
  }, []);

  useLayoutEffect(() => {
    measureActive();
    const track = trackRef.current;
    if (!track || typeof globalThis.ResizeObserver === 'undefined') return;
    const observer = new globalThis.ResizeObserver(measureActive);
    observer.observe(track);
    return () => observer.disconnect();
  }, [measureActive, options, value]);

  const hasSlidingPill = pill !== null;

  return (
    <Box
      ref={trackRef}
      sx={(theme) => {
        const pillShadow = `0 1px 2px ${alpha(theme.palette.common.black, theme.palette.mode === 'dark' ? 0.24 : 0.1)}`;
        return {
          '--segmented-inset': SHAPE_TOKENS.inset,
          '--segmented-radius': SHAPE_TOKENS.surface,
          position: 'relative',
          display: 'inline-flex',
          maxWidth: '100%',
          overflowX: 'auto',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
          p: 'var(--segmented-inset)',
          borderRadius: 'var(--segmented-radius)',
          backgroundColor: 'action.hover',
          '& .segmented-sliding-pill': {
            position: 'absolute',
            top: 'var(--segmented-inset)',
            bottom: 'var(--segmented-inset)',
            left: 0,
            zIndex: 0,
            pointerEvents: 'none',
            borderRadius: 'max(0px, calc(var(--segmented-radius) - var(--segmented-inset)))',
            backgroundColor: 'background.paper',
            boxShadow: pillShadow,
            transition: `transform ${MOTION_TRANSITION.surface}, width ${MOTION_TRANSITION.surface}`,
          },
          '& .MuiToggleButtonGroup-root': {
            position: 'relative',
            zIndex: 1,
            gap: 'var(--segmented-inset)',
            backgroundColor: 'transparent',
          },
          '& .MuiToggleButtonGroup-grouped': {
            minHeight: 32,
            px: 2.5,
            whiteSpace: 'nowrap',
            flexShrink: 0,
            border: '0 !important',
            borderRadius: 'max(0px, calc(var(--segmented-radius) - var(--segmented-inset))) !important',
            color: 'text.secondary',
            fontSize: TYPE_SCALE.label.size,
            fontWeight: FONT_WEIGHTS.medium,
            textTransform: 'none',
            transition: `background-color ${MOTION_TRANSITION.control}, color ${MOTION_TRANSITION.control}, transform ${MOTION_TRANSITION.control}`,
            '&:active:not(.Mui-disabled)': {
              transform: 'scale(0.98)',
            },
            '&.Mui-selected': {
              color: 'text.primary',
              backgroundColor: hasSlidingPill ? 'transparent' : 'background.paper',
              boxShadow: hasSlidingPill ? 'none' : pillShadow,
              '&:hover': {
                backgroundColor: hasSlidingPill ? 'transparent' : 'background.paper',
              },
            },
          },
        };
      }}
    >
      {hasSlidingPill && (
        <Box
          aria-hidden='true'
          className='segmented-sliding-pill'
          sx={{
            width: `${pill.width}px`,
            transform: `translateX(${pill.left}px)`,
          }}
        />
      )}
      <ToggleButtonGroup
        value={value}
        exclusive
        size='small'
        aria-label={ariaLabel}
        onChange={(_, nextValue: T | null) => {
          if (nextValue) onChange(nextValue);
        }}
      >
        {options.map((option) => (
          <ToggleButton
            key={option.value}
            id={option.id}
            value={option.value}
            aria-label={typeof option.label === 'string' ? undefined : String(option.label)}
          >
            {option.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
};

export default SegmentedControl;
