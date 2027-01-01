import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Typography from '@mui/material/Typography';

interface CustomizerRadioSettingProps<Value extends string> {
  id: string;
  label: string;
  value: Value | undefined;
  options: ReadonlyArray<{ value: Value; label: string }>;
  isLast?: boolean;
  onChange: (value: Value) => void;
}

const CustomizerRadioSetting = <Value extends string>({
  id,
  label,
  value,
  options,
  isLast = false,
  onChange,
}: CustomizerRadioSettingProps<Value>) => (
  <Box sx={{ mb: isLast ? undefined : 4 }}>
    <Typography id={`${id}-label`}>{label}</Typography>
    <RadioGroup
      id={id}
      aria-labelledby={`${id}-label`}
      row
      value={value}
      onChange={(event) => onChange(event.target.value as Value)}
      sx={{
        '& .MuiFormControlLabel-label': {
          fontSize: '.875rem',
          color: 'text.secondary',
        },
      }}
    >
      {options.map((option) => (
        <FormControlLabel
          key={option.value}
          value={option.value}
          label={option.label}
          control={<Radio id={`${id}-${option.value}`} />}
        />
      ))}
    </RadioGroup>
  </Box>
);

export default CustomizerRadioSetting;
