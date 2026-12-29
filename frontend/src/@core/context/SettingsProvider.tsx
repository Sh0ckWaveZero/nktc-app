'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import { initialSettings, SettingsContext, type Settings } from '@/@core/context/settingsContext';
import { pickAppearance, type Appearance } from './appearance-preference';
import { DARK_SCHEME_QUERY, resolveMode, restoreSettings, storeSettings } from './settings-storage';

interface SettingsProviderProps {
  children: ReactNode;
  storageKey?: string;
  /** Set only when this never renders on the server or during hydration. The first paint then uses the stored settings. */
  restoreOnFirstRender?: boolean;
  /** The appearance saved for the account, once it is known. */
  remote?: Appearance | null;
  onSave?: (appearance: Appearance) => void;
}

const DEFAULT_SETTINGS_STORAGE_KEY = 'settings';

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
    if (!remote) return;
    const cached = restoreSettings(storageKey) ?? initialSettings;
    const restored = { ...cached, ...remote, mode: resolveMode(remote.modePreference) };
    storeSettings(restored, storageKey);
    setSettings(restored);
  }, [storageKey, remote]);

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
