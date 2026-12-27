'use client';

// ** React Imports
import { createContext } from 'react';

// ** MUI Imports
import { PaletteMode, Direction } from '@mui/material';

// ** ThemeConfig Import
import themeConfig from '@/configs/themeConfig';
import { DEFAULT_FONT_SCALE } from '@/@core/utils/font-scale';

import type { ColorPresetId, CornerRadius, ModePreference } from '@/@core/theme/appearance';
import { DEFAULT_FONT_FAMILY, type FontFamilyPreference } from '@/@core/theme/tokens';
import type { FontScale } from '@/@core/utils/font-scale';

// ** Types Import
import { Skin, AppBar, Footer, ThemeColor, ContentWidth, VerticalNavToggle } from '@/@core/layouts/types';

export type Settings = {
  skin: Skin;
  appBar?: AppBar;
  footer?: Footer;
  /** The mode on screen. `modePreference` is what the user picked. */
  mode: PaletteMode;
  modePreference: ModePreference;
  colorPreset: ColorPresetId;
  cornerRadius: CornerRadius;
  navHidden?: boolean; // navigation menu
  appBarBlur: boolean;
  direction: Direction;
  navCollapsed: boolean;
  themeColor: ThemeColor;
  contentWidth: ContentWidth;
  layout?: 'vertical' | 'horizontal';
  lastLayout?: 'vertical' | 'horizontal';
  verticalNavToggleType: VerticalNavToggle;
  fontScale: FontScale;
  fontFamily: FontFamilyPreference;
  toastPosition?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
};

export type SettingsContextValue = {
  settings: Settings;
  saveSettings: (updatedSettings: Settings) => void;
};

export const initialSettings: Settings = {
  themeColor: 'primary',
  mode: themeConfig.mode,
  modePreference: themeConfig.mode,
  colorPreset: 'blue',
  cornerRadius: 'medium',
  footer: themeConfig.footer,
  layout: themeConfig.layout,
  lastLayout: themeConfig.layout,
  direction: themeConfig.direction,
  navHidden: themeConfig.navHidden,
  appBarBlur: themeConfig.appBarBlur,
  navCollapsed: themeConfig.navCollapsed,
  contentWidth: themeConfig.contentWidth,
  toastPosition: themeConfig.toastPosition,
  verticalNavToggleType: themeConfig.verticalNavToggleType,
  fontScale: DEFAULT_FONT_SCALE,
  fontFamily: DEFAULT_FONT_FAMILY,
  skin: themeConfig.layout === 'horizontal' && themeConfig.skin === 'semi-dark' ? 'default' : themeConfig.skin,
  appBar: themeConfig.layout === 'horizontal' && themeConfig.appBar === 'hidden' ? 'fixed' : themeConfig.appBar,
};

// ** Create Context
export const SettingsContext = createContext<SettingsContextValue>({
  saveSettings: () => null,
  settings: initialSettings,
});

export const SettingsConsumer = SettingsContext.Consumer;
