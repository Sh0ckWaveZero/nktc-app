import type { Settings } from '@/@core/context/settingsContext';

import CustomizerRadioSetting from './CustomizerRadioSetting';
import CustomizerSection from './CustomizerSection';
import CustomizerSwitchSetting from './CustomizerSwitchSetting';
import type { CustomizerSectionProps } from './types';

const MENU_LAYOUT_OPTIONS: Array<{ value: NonNullable<Settings['layout']>; label: string }> = [
  { value: 'vertical', label: 'Vertical' },
  { value: 'horizontal', label: 'Horizontal' },
];

const MENU_TOGGLE_OPTIONS: Array<{ value: Settings['verticalNavToggleType']; label: string }> = [
  { value: 'accordion', label: 'Accordion' },
  { value: 'collapse', label: 'Collapse' },
];

const MenuSection = ({ settings, onChange }: CustomizerSectionProps) => {
  const { appBar, layout, navCollapsed, navHidden, verticalNavToggleType } = settings;
  const canHideMenu = !(layout === 'horizontal' && appBar === 'hidden');
  const hasVerticalMenu = !navHidden && layout !== 'horizontal';

  return (
    <CustomizerSection title='Menu'>
      <CustomizerRadioSetting
        id='customizer-menu-layout'
        label='Menu Layout'
        value={layout}
        options={MENU_LAYOUT_OPTIONS}
        isLast={!canHideMenu}
        onChange={(value) => onChange({ layout: value, lastLayout: value })}
      />
      {hasVerticalMenu ? (
        <>
          <CustomizerRadioSetting
            id='customizer-menu-toggle'
            label='Menu Toggle'
            value={verticalNavToggleType}
            options={MENU_TOGGLE_OPTIONS}
            onChange={(value) => onChange({ verticalNavToggleType: value })}
          />
          <CustomizerSwitchSetting
            id='customizer-nav-collapsed'
            name='navCollapsed'
            label='Menu Collapsed'
            checked={navCollapsed}
            onChange={(checked) => onChange({ navCollapsed: checked })}
          />
        </>
      ) : null}
      {canHideMenu ? (
        <CustomizerSwitchSetting
          id='customizer-nav-hidden'
          name='navHidden'
          label='Menu Hidden'
          checked={navHidden}
          isLast
          onChange={(checked) => onChange({ navHidden: checked })}
        />
      ) : null}
    </CustomizerSection>
  );
};

export default MenuSection;
