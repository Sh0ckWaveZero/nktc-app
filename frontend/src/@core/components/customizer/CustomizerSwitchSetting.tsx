import Box from '@mui/material/Box';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';

interface CustomizerSwitchSettingProps {
  id: string;
  name: string;
  label: string;
  checked: boolean | undefined;
  isLast?: boolean;
  onChange: (checked: boolean) => void;
}

const CustomizerSwitchSetting = ({
  id,
  name,
  label,
  checked,
  isLast = false,
  onChange,
}: CustomizerSwitchSettingProps) => (
  <Box
    sx={{
      mb: isLast ? undefined : 4,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    }}
  >
    <Typography id={`${id}-label`}>{label}</Typography>
    <Switch
      id={id}
      name={name}
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
      slotProps={{ input: { 'aria-labelledby': `${id}-label` } }}
    />
  </Box>
);

export default CustomizerSwitchSetting;
