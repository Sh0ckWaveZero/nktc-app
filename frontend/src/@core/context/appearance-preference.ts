import type { Settings } from './settingsContext';

/** เลือกเฉพาะค่ารูปลักษณ์ที่ซิงก์ระหว่างอุปกรณ์ */
export const pickAppearance = ({
  modePreference,
  colorPreset,
  cornerRadius,
  fontScale,
  fontFamily,
  contentWidth,
  navCollapsed,
}: Settings) => ({
  modePreference,
  colorPreset,
  cornerRadius,
  fontScale,
  fontFamily,
  contentWidth,
  navCollapsed,
});

export type Appearance = ReturnType<typeof pickAppearance>;
