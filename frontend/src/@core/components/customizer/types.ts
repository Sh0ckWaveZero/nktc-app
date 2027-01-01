import type { Settings } from '@/@core/context/settingsContext';

export interface CustomizerSectionProps {
  settings: Settings;
  onChange: (changes: Partial<Settings>) => void;
}
