import { t } from "elysia";

/** ตรวจสอบค่ารูปลักษณ์ตามตัวเลือกใน frontend */
export const appearanceBody = t.Object({
  userId: t.String(),
  appearance: t.Object({
    modePreference: t.UnionEnum(["system", "light", "dark"]),
    colorPreset: t.UnionEnum(["blue", "indigo", "purple", "teal", "green", "orange", "pink"]),
    cornerRadius: t.UnionEnum(["small", "medium", "large"]),
    fontScale: t.Union([t.Literal(1), t.Literal(1.125), t.Literal(1.25)]),
    fontFamily: t.UnionEnum(["system", "Kanit", "Sarabun", "Prompt", "Noto Sans Thai", "IBM Plex Sans Thai", "Anuphan", "OpenEkkamai"]),
    contentWidth: t.UnionEnum(["full", "boxed"]),
    navCollapsed: t.Boolean(),
    isNewYearEnabled: t.Optional(t.Boolean()),
  }, { additionalProperties: false }),
}, { additionalProperties: false });
