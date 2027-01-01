import type { PaletteMode } from '@mui/material';

import { initialSettings, type Settings } from '@/@core/context/settingsContext';
import { isColorPresetId, isCornerRadius, isModePreference, type ModePreference } from '@/@core/theme/appearance';
import { DEFAULT_FONT_FAMILY, isFontFamilyPreference } from '@/@core/theme/tokens';
import { DEFAULT_FONT_SCALE, isFontScale } from '@/@core/utils/font-scale';

const staticSettings = {
  appBar: initialSettings.appBar,
  footer: initialSettings.footer,
  layout: initialSettings.layout,
  navHidden: initialSettings.navHidden,
  lastLayout: initialSettings.lastLayout,
  toastPosition: initialSettings.toastPosition,
};

export const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';

export const resolveMode = (preference: ModePreference): PaletteMode => {
  if (preference !== 'system') return preference;

  return window.matchMedia(DARK_SCHEME_QUERY).matches ? 'dark' : 'light';
};

export const restoreSettings = (storageKey: string): Settings | null => {
  let settings = null;

  if (typeof window !== 'undefined') {
    try {
      const storedData: string | null = window.localStorage.getItem(storageKey);

      if (storedData) {
        const storedSettings = JSON.parse(storedData) as Partial<Settings>;
        // Settings stored before the preference existed only have the mode.
        const storedMode = storedSettings.modePreference ?? storedSettings.mode;
        const modePreference = isModePreference(storedMode) ? storedMode : initialSettings.modePreference;

        settings = {
          ...initialSettings,
          ...storedSettings,
          ...staticSettings,
          contentWidth:
            storedSettings.contentWidth === 'boxed' || storedSettings.contentWidth === 'full'
              ? storedSettings.contentWidth
              : initialSettings.contentWidth,
          navCollapsed:
            typeof storedSettings.navCollapsed === 'boolean'
              ? storedSettings.navCollapsed
              : initialSettings.navCollapsed,
          modePreference,
          mode: resolveMode(modePreference),
          isNewYearEnabled: storedSettings.isNewYearEnabled === true,
          colorPreset: isColorPresetId(storedSettings.colorPreset)
            ? storedSettings.colorPreset
            : initialSettings.colorPreset,
          cornerRadius: isCornerRadius(storedSettings.cornerRadius)
            ? storedSettings.cornerRadius
            : initialSettings.cornerRadius,
          fontScale: isFontScale(storedSettings.fontScale) ? storedSettings.fontScale : DEFAULT_FONT_SCALE,
          fontFamily: isFontFamilyPreference(storedSettings.fontFamily)
            ? storedSettings.fontFamily
            : DEFAULT_FONT_FAMILY,
        };
      } else {
        settings = initialSettings;
      }
    } catch (err) {
      console.error(err);
    }
  } else {
    settings = initialSettings;
  }

  return settings;
};

// set settings in localStorage
export const storeSettings = (settings: Settings, storageKey: string) => {
  if (typeof window !== 'undefined') {
    const initSettings = Object.assign({}, settings);

    delete initSettings.appBar;
    delete initSettings.footer;
    delete initSettings.layout;
    delete initSettings.navHidden;
    delete initSettings.lastLayout;
    delete initSettings.toastPosition;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(initSettings));
    } catch {
      // Keep in-memory settings when browser storage is disabled.
    }
  }
};
