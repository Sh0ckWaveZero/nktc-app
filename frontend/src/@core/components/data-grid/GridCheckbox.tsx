import { useEffect, useRef } from 'react';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import type { GridSlotProps } from '@mui/x-data-grid';

/**
 * Data Grid 8 hands the checkbox its input attributes as `inputProps`, which MUI 9 no longer reads: they ended up on
 * a span, and the checkbox lost its label. This passes them through `slotProps.input`.
 */
const GridCheckbox = ({
  autoFocus,
  className,
  fullWidth: _fullWidth,
  label,
  material,
  ref,
  slotProps,
  ...props
}: GridSlotProps['baseCheckbox']) => {
  const inputRef = useRef<HTMLInputElement>(null);

  // The grid moves the focus between cells through this prop, after the checkbox has mounted
  useEffect(() => {
    if (autoFocus) inputRef.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  const checkbox = (
    <Checkbox
      {...props}
      {...material}
      ref={ref}
      className={label ? undefined : className}
      slotProps={{ input: { ...slotProps?.htmlInput, ref: inputRef } }}
    />
  );

  return label ? <FormControlLabel className={className} control={checkbox} label={label} /> : checkbox;
};

export default GridCheckbox;
