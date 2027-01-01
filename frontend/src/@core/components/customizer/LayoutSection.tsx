import type { Settings } from '@/@core/context/settingsContext';

import CustomizerRadioSetting from './CustomizerRadioSetting';
import CustomizerSection from './CustomizerSection';
import CustomizerSwitchSetting from './CustomizerSwitchSetting';
import type { CustomizerSectionProps } from './types';

const CONTENT_WIDTH_OPTIONS: Array<{ value: Settings['contentWidth']; label: string }> = [
  { value: 'full', label: 'Full' },
  { value: 'boxed', label: 'Boxed' },
];

const APP_BAR_OPTIONS: Array<{ value: NonNullable<Settings['appBar']>; label: string }> = [
  { value: 'fixed', label: 'Fixed' },
  { value: 'static', label: 'Static' },
  { value: 'hidden', label: 'Hidden' },
];

const HORIZONTAL_APP_BAR_OPTIONS = APP_BAR_OPTIONS.filter((option) => option.value !== 'hidden');

const FOOTER_OPTIONS: Array<{ value: NonNullable<Settings['footer']>; label: string }> = [
  { value: 'fixed', label: 'Fixed' },
  { value: 'static', label: 'Static' },
  { value: 'hidden', label: 'Hidden' },
];

const LayoutSection = ({ settings, onChange }: CustomizerSectionProps) => {
  const { appBar, appBarBlur, contentWidth, direction, footer, layout } = settings;

  return (
    <CustomizerSection title='Layout'>
      <CustomizerRadioSetting
        id='customizer-content-width'
        label='Content Width'
        value={contentWidth}
        options={CONTENT_WIDTH_OPTIONS}
        onChange={(value) => onChange({ contentWidth: value })}
      />
      <CustomizerRadioSetting
        id='customizer-app-bar'
        label='AppBar Type'
        value={appBar}
        options={layout === 'horizontal' ? HORIZONTAL_APP_BAR_OPTIONS : APP_BAR_OPTIONS}
        onChange={(value) => onChange({ appBar: value })}
      />
      <CustomizerRadioSetting
        id='customizer-footer'
        label='Footer Type'
        value={footer}
        options={FOOTER_OPTIONS}
        onChange={(value) => onChange({ footer: value })}
      />
      <CustomizerSwitchSetting
        id='customizer-app-bar-blur'
        name='appBarBlur'
        label='AppBar Blur'
        checked={appBarBlur}
        onChange={(checked) => onChange({ appBarBlur: checked })}
      />
      <CustomizerSwitchSetting
        id='customizer-direction'
        name='direction'
        label='RTL'
        checked={direction === 'rtl'}
        isLast
        onChange={(checked) => onChange({ direction: checked ? 'rtl' : 'ltr' })}
      />
    </CustomizerSection>
  );
};

export default LayoutSection;
