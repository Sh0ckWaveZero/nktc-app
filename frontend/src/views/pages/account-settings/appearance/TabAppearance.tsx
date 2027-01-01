'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CardContent from '@mui/material/CardContent';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import SettingsField from '../components/settings-field';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import { PartyPopper } from 'lucide-react';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { Check } from '@/@core/components/icon/lucide';
import { Laptop } from '@/@core/components/icon/lucide';
import { Restore } from '@/@core/components/icon/lucide';
import { WeatherNight } from '@/@core/components/icon/lucide';
import { WeatherSunny } from '@/@core/components/icon/lucide';

import { initialSettings, type Settings } from '@/@core/context/settingsContext';
import { useSettings } from '@/@core/hooks/useSettings';
import { COLOR_PRESET_IDS, COLOR_PRESETS, CORNER_RADII, type ColorPresetId } from '@/@core/theme/appearance';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { FONT_FAMILY_OPTIONS, FONT_STACKS, type FontFamilyPreference } from '@/@core/theme/tokens';

import AppearancePreview from './AppearancePreview';
import OptionRow from './OptionRow';

const APPEARANCE_KEYS = [
  'modePreference',
  'isNewYearEnabled',
  'colorPreset',
  'cornerRadius',
  'fontScale',
  'fontFamily',
  'contentWidth',
  'navCollapsed',
] as const satisfies readonly (keyof Settings)[];

const defaultAppearance = Object.fromEntries(APPEARANCE_KEYS.map((key) => [key, initialSettings[key]])) as Pick<
  Settings,
  (typeof APPEARANCE_KEYS)[number]
>;

const TabAppearance = () => {
  const { settings, saveSettings } = useSettings();
  const isDefault = APPEARANCE_KEYS.every((key) => settings[key] === defaultAppearance[key]);
  const change = (changes: Partial<Settings>) => saveSettings({ ...settings, ...changes });

  return (
    <CardContent id='appearance-settings' sx={{ display: 'grid', gap: 8 }}>
      <Stack sx={{ gap: 4 }}>
        <Stack
          direction='row'
          useFlexGap
          sx={{ flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2, minHeight: 40 }}
        >
          <Typography component='h2' variant='h6'>
            รูปลักษณ์
          </Typography>
          <Button
            id='appearance-reset-button'
            color='secondary'
            startIcon={<Restore />}
            disabled={isDefault}
            onClick={() => change(defaultAppearance)}
          >
            คืนค่าเริ่มต้น
          </Button>
        </Stack>
        <AppearancePreview />
        <Stack
          component='label'
          direction='row'
          sx={{ alignItems: 'center', gap: 3, cursor: 'pointer', p: 3, borderRadius: 1, bgcolor: 'action.hover' }}
        >
          <PartyPopper size={22} aria-hidden='true' />
          <Box sx={{ flex: 1 }}>
            <Typography sx={{ fontWeight: 500 }}>ธีมปีใหม่</Typography>
            <Typography variant='body2' color='text.secondary'>
              แสดงพลุเต็มหน้าจอบนทุกอุปกรณ์ที่ใช้บัญชีนี้
            </Typography>
          </Box>
          <Switch
            checked={settings.isNewYearEnabled ?? false}
            onChange={(event) => change({ isNewYearEnabled: event.target.checked })}
            slotProps={{ input: { 'aria-label': 'ธีมปีใหม่' } }}
          />
        </Stack>
      </Stack>

      <Stack sx={{ gap: 5 }}>
        <Stack sx={{ gap: 2 }}>
          <Typography id='appearance-color-label' sx={{ fontWeight: 500 }}>
            สีหลัก
          </Typography>
          <ToggleButtonGroup
            id='appearance-color'
            exclusive
            value={settings.colorPreset}
            aria-labelledby='appearance-color-label'
            onChange={(_event, next: ColorPresetId | null) => next && change({ colorPreset: next })}
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(8.5rem, 1fr))',
              gap: 2,
              '&& .MuiToggleButton-root': {
                m: 0,
                border: 1,
                borderColor: 'var(--settings-outline)',
                borderRadius: SHAPE_TOKENS.control,
              },
              '&& .Mui-selected': { borderColor: 'primary.main' },
            }}
          >
            {COLOR_PRESET_IDS.map((presetId) => (
              <ToggleButton
                key={presetId}
                id={`appearance-color-${presetId}`}
                value={presetId}
                sx={{
                  justifyContent: 'flex-start',
                  gap: 2,
                  minHeight: 48,
                  px: 2.5,
                  lineHeight: 1.3,
                  textAlign: 'start',
                }}
              >
                <Box
                  aria-hidden
                  sx={{
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                    width: 24,
                    height: 24,
                    borderRadius: SHAPE_TOKENS.circle,
                    backgroundColor: COLOR_PRESETS[presetId].shades[settings.mode].main,
                    color: settings.mode === 'light' ? 'common.white' : 'common.black',
                  }}
                >
                  {settings.colorPreset === presetId && <Check sx={{ fontSize: 16 }} />}
                </Box>
                {COLOR_PRESETS[presetId].label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Stack>

        <OptionRow
          id='appearance-mode'
          label='โหมดสี'
          value={settings.modePreference}
          options={[
            { value: 'light', label: 'สว่าง', icon: <WeatherSunny fontSize='small' /> },
            { value: 'dark', label: 'มืด', icon: <WeatherNight fontSize='small' /> },
            { value: 'system', label: 'ตามเครื่อง', icon: <Laptop fontSize='small' /> },
          ]}
          onChange={(modePreference) => change({ modePreference })}
        />
        <OptionRow
          id='appearance-radius'
          label='มุมกล่องและปุ่ม'
          value={settings.cornerRadius}
          options={[
            { value: 'small', label: CORNER_RADII.small.label },
            { value: 'medium', label: CORNER_RADII.medium.label },
            { value: 'large', label: CORNER_RADII.large.label },
          ]}
          onChange={(cornerRadius) => change({ cornerRadius })}
        />
        <OptionRow
          id='appearance-font-scale'
          label='ขนาดตัวอักษร'
          value={settings.fontScale}
          options={[
            { value: 1, label: 'ปกติ' },
            { value: 1.125, label: 'ใหญ่' },
            { value: 1.25, label: 'ใหญ่มาก' },
          ]}
          onChange={(fontScale) => change({ fontScale })}
        />
        <Box
          id='appearance-font-family-row'
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'minmax(0, 1fr) minmax(0, 22rem)' },
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Typography id='appearance-font-family-heading' sx={{ fontWeight: 500 }}>
            แบบอักษรภาษาไทย
          </Typography>
          <SettingsField id='appearance-font-family' label='แบบอักษร'>
            <FormControl fullWidth size='small'>
              <Select
                id='appearance-font-family'
                labelId='appearance-font-family-label'

                value={settings.fontFamily}
                onChange={(event) => change({ fontFamily: event.target.value as FontFamilyPreference })}
                aria-labelledby='appearance-font-family-label'
              >
                <MenuItem value='system'>ตามระบบ</MenuItem>
                {FONT_FAMILY_OPTIONS.map((fontFamily) => (
                  <MenuItem key={fontFamily} value={fontFamily} sx={{ fontFamily: FONT_STACKS.for(fontFamily) }}>
                    {fontFamily}
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText>ตามระบบใช้ฟอนต์ที่วิทยาลัยกำหนด</FormHelperText>
            </FormControl>
          </SettingsField>
        </Box>
        {/* Both options only change anything on a wide screen, where the menu is docked. */}
        <Box sx={{ display: { xs: 'none', lg: 'grid' }, gap: 5 }}>
          <OptionRow
            id='appearance-content-width'
            label='ความกว้างของหน้า'
            value={settings.contentWidth}
            options={[
              { value: 'boxed', label: 'พอดีสายตา' },
              { value: 'full', label: 'เต็มจอ' },
            ]}
            onChange={(contentWidth) => change({ contentWidth })}
          />
          <OptionRow
            id='appearance-menu'
            label='เมนูด้านซ้าย'
            value={settings.navCollapsed ? 'collapsed' : 'expanded'}
            options={[
              { value: 'expanded', label: 'แสดงเต็ม' },
              { value: 'collapsed', label: 'ย่อเหลือไอคอน' },
            ]}
            onChange={(menu) => change({ navCollapsed: menu === 'collapsed' })}
          />
        </Box>
      </Stack>
    </CardContent>
  );
};

export default TabAppearance;
