'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import { initialSettings, SettingsContext, type Settings } from '@/@core/context/settingsContext';
import { DEFAULT_FONT_SCALE, isFontScale } from '@/@core/utils/font-scale';

interface SettingsProviderProps {
  children: ReactNode;
  storageKey?: string;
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

const restoreSettings = (storageKey: string): Settings | null => {
  let settings = null;

  if (typeof window !== 'undefined') {
    try {
      const storedData: string | null = window.localStorage.getItem(storageKey);

      if (storedData) {
        const storedSettings = JSON.parse(storedData) as Partial<Settings>;

        settings = {
          ...initialSettings,
          ...storedSettings,
          ...staticSettings,
          fontScale: isFontScale(storedSettings.fontScale) ? storedSettings.fontScale : DEFAULT_FONT_SCALE,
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
    window.localStorage.setItem(storageKey, JSON.stringify(initSettings));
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

export const SettingsProvider = ({ children, storageKey = DEFAULT_SETTINGS_STORAGE_KEY }: SettingsProviderProps) => {
  const [settings, setSettings] = useState<Settings>(initialSettings);

  useEffect(() => {
    // Stored settings exist only in the browser, so they are applied after hydration.
    const restoredSettings = restoreSettings(storageKey);

    if (restoredSettings) {
      setSettings(restoredSettings);
    }
  }, [storageKey]);

  const saveSettings = useCallback(
    (updatedSettings: Settings) => {
      const nextSettings = normalizeForLayout(updatedSettings);

      storeSettings(nextSettings, storageKey);
      setSettings(nextSettings);
    },
    [storageKey],
  );

  const contextValue = useMemo(() => ({ settings, saveSettings }), [settings, saveSettings]);

  return <SettingsContext.Provider value={contextValue}>{children}</SettingsContext.Provider>;
};
