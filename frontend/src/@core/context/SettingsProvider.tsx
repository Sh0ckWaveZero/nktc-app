'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { PaletteMode } from '@mui/material';

import { initialSettings, SettingsContext, type Settings } from '@/@core/context/settingsContext';
import { isColorPresetId, isCornerRadius, isModePreference, type ModePreference } from '@/@core/theme/appearance';
import { DEFAULT_FONT_FAMILY, isFontFamilyPreference } from '@/@core/theme/tokens';
import { DEFAULT_FONT_SCALE, isFontScale } from '@/@core/utils/font-scale';
import { pickAppearance, type Appearance } from './appearance-preference';

interface SettingsProviderProps {
  children: ReactNode;
  storageKey?: string;
  /** Set only when this never renders on the server or during hydration. The first paint then uses the stored settings. */
  restoreOnFirstRender?: boolean;
  remote?: Appearance | null;
  onSave?: (appearance: Appearance) => void;
}

const DEFAULT_SETTINGS_STORAGE_KEY = 'settings';

const staticSettings = {
  appBar: initialSettings.appBar,
  footer: initialSettings.footer,
  layout: initialSettings.layout,
  navHidden: initialSettings.navHidden,
  lastLayout: initialSettings.lastLayout,
  toastPosition: initialSettings.toastPosition,
};

const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';

const resolveMode = (preference: ModePreference): PaletteMode => {
  if (preference !== 'system') return preference;

  return window.matchMedia(DARK_SCHEME_QUERY).matches ? 'dark' : 'light';
};

const restoreSettings = (storageKey: string): Settings | null => {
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
const storeSettings = (settings: Settings, storageKey: string) => {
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

// The horizontal layout has no semi-dark skin and cannot hide its app bar.
const normalizeForLayout = (settings: Settings): Settings => {
  if (settings.layout !== 'horizontal') return settings;

  return {
    ...settings,
    skin: settings.skin === 'semi-dark' ? 'default' : settings.skin,
    appBar: settings.appBar === 'hidden' ? 'fixed' : settings.appBar,
  };
};

export const SettingsProvider = ({
  children,
  storageKey = DEFAULT_SETTINGS_STORAGE_KEY,
  restoreOnFirstRender = false,
  remote,
  onSave,
}: SettingsProviderProps) => {
  const [settings, setSettings] = useState<Settings>(
    () => (restoreOnFirstRender ? restoreSettings(storageKey) : null) ?? initialSettings,
  );

  useEffect(() => {
    if (restoreOnFirstRender) return;
    // Stored settings exist only in the browser, so they are applied after hydration.
    setSettings(restoreSettings(storageKey) ?? initialSettings);
  }, [storageKey, restoreOnFirstRender]);

  useEffect(() => {
    if (remote === undefined) return;
    const cached = restoreSettings(storageKey) ?? initialSettings;
    if (remote === null) {
      onSave?.(pickAppearance(cached));
      return;
    }
    const restored = { ...cached, ...remote, mode: resolveMode(remote.modePreference) };
    storeSettings(restored, storageKey);
    setSettings(restored);
  }, [storageKey, remote, onSave]);

  const followsSystem = settings.modePreference === 'system';

  useEffect(() => {
    if (!followsSystem) return;

    const query = window.matchMedia(DARK_SCHEME_QUERY);
    const followSystem = () => setSettings((current) => ({ ...current, mode: resolveMode('system') }));

    query.addEventListener('change', followSystem);

    return () => query.removeEventListener('change', followSystem);
  }, [followsSystem]);

  const saveSettings = useCallback(
    (updatedSettings: Settings) => {
      const nextSettings = normalizeForLayout({
        ...updatedSettings,
        mode: resolveMode(updatedSettings.modePreference),
      });

      storeSettings(nextSettings, storageKey);
      setSettings(nextSettings);
      onSave?.(pickAppearance(nextSettings));
    },
    [storageKey, onSave],
  );

  const contextValue = useMemo(() => ({ settings, saveSettings }), [settings, saveSettings]);

  return <SettingsContext.Provider value={contextValue}>{children}</SettingsContext.Provider>;
};
