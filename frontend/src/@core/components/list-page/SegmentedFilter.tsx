'use client';

import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { alpha, type SxProps, type Theme } from '@mui/material/styles';

import { FONT_WEIGHTS, MOTION_TRANSITION, TYPE_SCALE } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

export interface SegmentOption<Value extends string> {
  value: Value;
  label: string;
  /** How many rows the option shows. Left out while the number is still loading. */
  count?: number;
}

interface SegmentedFilterProps<Value extends string> {
  id: string;
  /** Says what is being filtered. */
  label: string;
  options: SegmentOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  sx?: SxProps<Theme>;
}

interface PillRect {
  left: number;
  width: number;
}

/** Switches between a few views of one list, with the size of each. For longer lists of choices use FacetFilter. */
const SegmentedFilter = <Value extends string>({
  id,
  label,
  options,
  value,
  onChange,
  sx,
}: SegmentedFilterProps<Value>) => {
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
      sx={[
        (theme) => {
          const pillShadow = `0 1px 2px ${alpha(theme.palette.common.black, theme.palette.mode === 'dark' ? 0.24 : 0.1)}`;
          return {
            '--segment-inset': SHAPE_TOKENS.inset,
            '--segment-radius': SHAPE_TOKENS.surface,
            position: 'relative',
            display: 'flex',
            width: { xs: '100%', sm: 'fit-content' },
            maxWidth: '100%',
            overflowX: 'auto',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
            p: 'var(--segment-inset)',
            borderRadius: 'var(--segment-radius)',
            backgroundColor: 'action.hover',
            '& .segmented-filter-pill': {
              position: 'absolute',
              top: 'var(--segment-inset)',
              bottom: 'var(--segment-inset)',
              left: 0,
              zIndex: 0,
              pointerEvents: 'none',
              borderRadius: 'max(0px, calc(var(--segment-radius) - var(--segment-inset)))',
              backgroundColor: 'background.paper',
              boxShadow: pillShadow,
              transition: `transform ${MOTION_TRANSITION.surface}, width ${MOTION_TRANSITION.surface}`,
            },
            '& .MuiToggleButtonGroup-root': {
              position: 'relative',
              zIndex: 1,
              width: '100%',
              gap: 'var(--segment-inset)',
              backgroundColor: 'transparent',
            },
            '& .MuiToggleButtonGroup-grouped': {
              flexGrow: 1,
              minHeight: { xs: 44, sm: 32 },
              px: { xs: 1, sm: 3 },
              border: '0 !important',
              borderRadius: 'max(0px, calc(var(--segment-radius) - var(--segment-inset))) !important',
              color: 'text.secondary',
              fontSize: TYPE_SCALE.label.size,
              fontWeight: FONT_WEIGHTS.medium,
              textTransform: 'none',
              whiteSpace: 'nowrap',
              transition: `background-color ${MOTION_TRANSITION.control}, color ${MOTION_TRANSITION.control}, transform ${MOTION_TRANSITION.control}`,
              '&:active:not(.Mui-disabled)': {
                transform: 'scale(0.98)',
              },
              '&.Mui-selected': {
                color: 'text.primary',
                backgroundColor: hasSlidingPill ? 'transparent' : 'background.paper',
                boxShadow: hasSlidingPill ? 'none' : pillShadow,
                '&:hover': { backgroundColor: hasSlidingPill ? 'transparent' : 'background.paper' },
              },
            },
          };
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {hasSlidingPill && (
        <Box
          aria-hidden='true'
          className='segmented-filter-pill'
          sx={{
            width: `${pill.width}px`,
            transform: `translateX(${pill.left}px)`,
          }}
        />
      )}
      <ToggleButtonGroup
        id={id}
        aria-label={label}
        value={value}
        exclusive
        size='small'
        onChange={(_, next: Value | null) => {
          if (next) onChange(next);
        }}
      >
        {options.map((option) => (
          <ToggleButton key={option.value} id={`${id}-${option.value}`} value={option.value}>
            {option.count === undefined ? option.label : `${option.label} (${option.count})`}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
};

export default SegmentedFilter;
