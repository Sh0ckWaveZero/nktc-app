/** Named font families, weights and type roles used across the application. */
export const FONT_FAMILIES = {
  kanit: 'Kanit',
  sarabun: 'Sarabun',
  prompt: 'Prompt',
  notoSansThai: 'Noto Sans Thai',
  ibmPlexSansThai: 'IBM Plex Sans Thai',
  anuphan: 'Anuphan',
  openEkkamai: 'OpenEkkamai',
} as const;

/** Families bundled through next/font, each keyed to the CSS variable it defines. Every other family loads from Google Fonts at runtime. */
const BUNDLED_FONT_VARIABLES = {
  [FONT_FAMILIES.kanit]: 'var(--font-kanit)',
  [FONT_FAMILIES.openEkkamai]: 'var(--font-open-ekkamai)',
} as const;

export const isBundledFontFamily = (family: string): family is keyof typeof BUNDLED_FONT_VARIABLES =>
  (Object.keys(BUNDLED_FONT_VARIABLES) as string[]).includes(family);

export type ThaiFontFamily = (typeof FONT_FAMILIES)[keyof typeof FONT_FAMILIES];
export type FontFamilyPreference = ThaiFontFamily | 'system';
export const DEFAULT_FONT_FAMILY: FontFamilyPreference = 'system';
export const FONT_FAMILY_OPTIONS = Object.values(FONT_FAMILIES) as ThaiFontFamily[];

export const isThaiFontFamily = (value: unknown): value is ThaiFontFamily =>
  typeof value === 'string' && FONT_FAMILY_OPTIONS.includes(value as ThaiFontFamily);

export const isFontFamilyPreference = (value: unknown): value is FontFamilyPreference =>
  value === 'system' || isThaiFontFamily(value);

export const FONT_WEIGHTS = { regular: 400, medium: 500, semibold: 600, bold: 700 } as const;

export const TYPE_SCALE = {
  metric: { size: '1.75rem', weight: FONT_WEIGHTS.semibold, lineHeight: 1.2 },
  display: { size: '1.375rem', weight: FONT_WEIGHTS.semibold, lineHeight: 1.25 },
  pageTitle: { size: '1.25rem', weight: FONT_WEIGHTS.semibold, lineHeight: 1.35 },
  sectionTitle: { size: '1.125rem', weight: FONT_WEIGHTS.semibold, lineHeight: 1.45 },
  body: { size: '0.875rem', weight: FONT_WEIGHTS.regular, lineHeight: 1.55 },
  bodyLarge: { size: '1rem', weight: FONT_WEIGHTS.regular, lineHeight: 1.55 },
  label: { size: '0.8125rem', weight: FONT_WEIGHTS.medium, lineHeight: 1.45 },
  caption: { size: '0.75rem', weight: FONT_WEIGHTS.regular, lineHeight: 1.5 },
  tableHeader: { size: '0.8125rem', weight: FONT_WEIGHTS.semibold, lineHeight: 1.4 },
} as const;

export const FONT_STACKS = {
  app: 'var(--font-app), "Kanit", "Noto Sans Thai", "Sarabun", sans-serif',
  default: 'var(--font-app), "Kanit", "Noto Sans Thai", "Sarabun", sans-serif',
  for: (family: string) => isBundledFontFamily(family) ? `${BUNDLED_FONT_VARIABLES[family]}, "${family}", sans-serif` : `"${family}", "Noto Sans Thai", "Sarabun", sans-serif`,
} as const;

export const CONTROL_DENSITY = {
  field: { regular: 40, compact: 36, mobile: 44 },
  button: { regular: 40, compact: 36, mobile: 44 },
  table: { header: 44, row: 46, footer: 44 },
} as const;
