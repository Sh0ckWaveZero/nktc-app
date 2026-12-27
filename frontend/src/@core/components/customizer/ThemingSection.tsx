import Switch from '@mui/material/Switch';
import { styled } from '@mui/material/styles';
import InputLabel from '@mui/material/InputLabel';
import Typography from '@mui/material/Typography';
import Box, { BoxProps } from '@mui/material/Box';
import Check from 'mdi-material-ui/Check';

import type { Settings } from '@/@core/context/settingsContext';

import CustomizerRadioSetting from './CustomizerRadioSetting';
import CustomizerSection from './CustomizerSection';
import type { CustomizerSectionProps } from './types';

const ColorBox = styled(Box)<BoxProps>(({ theme }) => ({
  width: 40,
  height: 40,
  display: 'flex',
  cursor: 'pointer',
  alignItems: 'center',
  justifyContent: 'center',
  margin: theme.spacing(0, 1.5),
  color: theme.palette.common.white,
  transition: 'box-shadow .25s ease',
  borderRadius: theme.shape.borderRadius,
}));

const SKIN_OPTIONS: Array<{ value: Settings['skin']; label: string }> = [
  { value: 'default', label: 'Default' },
  { value: 'bordered', label: 'Bordered' },
  { value: 'semi-dark', label: 'Semi Dark' },
];

const HORIZONTAL_SKIN_OPTIONS = SKIN_OPTIONS.filter((option) => option.value !== 'semi-dark');

const THEME_COLORS: Array<{ name: Settings['themeColor']; backgroundColor: string }> = [
  { name: 'primary', backgroundColor: '#9155FD' },
  { name: 'success', backgroundColor: 'success.main' },
  { name: 'error', backgroundColor: 'error.main' },
  { name: 'warning', backgroundColor: 'warning.main' },
  { name: 'info', backgroundColor: 'info.main' },
];

const ThemingSection = ({ settings, onChange }: CustomizerSectionProps) => {
  const { layout, mode, skin, themeColor } = settings;

  return (
    <CustomizerSection title='Theming'>
      <CustomizerRadioSetting
        id='customizer-skin'
        label='Skin'
        value={skin}
        options={layout === 'horizontal' ? HORIZONTAL_SKIN_OPTIONS : SKIN_OPTIONS}
        onChange={(value) => onChange({ skin: value })}
      />

      <Box sx={{ mb: 4 }}>
        <Typography>Mode</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <InputLabel
            htmlFor='change-mode'
            sx={{
              cursor: 'pointer',
              fontSize: '0.875rem',
              color: 'text.secondary',
            }}
          >
            Light
          </InputLabel>
          <Switch
            id='change-mode'
            name='change-mode'
            checked={mode === 'dark'}
            onChange={(e) => onChange({ mode: e.target.checked ? 'dark' : 'light' })}
          />
          <InputLabel
            htmlFor='change-mode'
            sx={{
              cursor: 'pointer',
              fontSize: '0.875rem',
              color: 'text.secondary',
            }}
          >
            Dark
          </InputLabel>
        </Box>
      </Box>

      <Box>
        <Typography sx={{ mb: 2.5 }}>Primary Color</Typography>
        <Box sx={{ display: 'flex' }}>
          {THEME_COLORS.map(({ name, backgroundColor }) => {
            const isSelected = themeColor === name;

            return (
              <ColorBox
                key={name}
                id={`customizer-color-${name}`}
                onClick={() => onChange({ themeColor: name })}
                sx={{
                  backgroundColor,
                  '&:first-of-type': { ml: 0 },
                  '&:last-of-type': { mr: 0 },
                  ...(isSelected ? { boxShadow: 9 } : { '&:hover': { boxShadow: 4 } }),
                }}
              >
                {isSelected ? <Check fontSize='small' /> : null}
              </ColorBox>
            );
          })}
        </Box>
      </Box>
    </CustomizerSection>
  );
};

export default ThemingSection;
