import { prisma } from "@/libs/prisma";
import { BadRequestError } from "@/libs/errors";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const MAX_UPLOAD_BACKGROUND_COUNT = 8;
const ALLOWED_FONTS = ["Kanit", "Sarabun", "Prompt", "Noto Sans Thai", "IBM Plex Sans Thai", "Anuphan", "OpenEkkamai"];
const DEPARTMENT_BACKGROUNDS = [
  { id: "it", name: "เทคโนโลยีสารสนเทศ", src: "/images/pages/departments/it.png" },
  { id: "marketing", name: "การตลาด", src: "/images/pages/departments/marketing.png" },
  { id: "accounting", name: "การบัญชี", src: "/images/pages/departments/accounting.png" },
  { id: "business-computing", name: "คอมพิวเตอร์ธุรกิจ", src: "/images/pages/departments/business-computing.png" },
  { id: "machining", name: "ช่างกลโรงงาน", src: "/images/pages/departments/machining.png" },
  { id: "construction", name: "ช่างก่อสร้าง", src: "/images/pages/departments/construction.png" },
  { id: "welding", name: "ช่างเชื่อมโลหะ", src: "/images/pages/departments/welding.png" },
  { id: "electrical", name: "ช่างไฟฟ้ากำลัง", src: "/images/pages/departments/electrical.png" },
  { id: "automotive", name: "ช่างยนต์", src: "/images/pages/departments/automotive.png" },
  { id: "electronics", name: "ช่างอิเล็กทรอนิกส์", src: "/images/pages/departments/electronics.png" },
  { id: "languages", name: "ภาษาต่างประเทศธุรกิจ", src: "/images/pages/departments/languages.png" },
  { id: "logistics", name: "โลจิสติกส์", src: "/images/pages/departments/logistics.png" },
  { id: "architecture", name: "สถาปัตยกรรม", src: "/images/pages/departments/architecture.png" },
];
// Drawn by the frontend. Ids and names match branding-backgrounds.ts there.
const ANIMATED_BACKGROUNDS = [
  { id: "toolpath", name: "เส้นทางเดินเครื่อง", type: "preset", src: null },
  { id: "gear-mesh", name: "เฟืองขบกัน", type: "preset", src: null },
  { id: "dot-wave", name: "คลื่นจุด", type: "preset", src: null },
  { id: "soft-light", name: "แสงนุ่ม", type: "preset", src: null },
  { id: "circuit", name: "ลายวงจร", type: "preset", src: null },
  { id: "floor-grid", name: "ตารางสามมิติ", type: "preset", src: null },
  { id: "contour", name: "เส้นชั้นความสูง", type: "preset", src: null },
];
const BRANDING_PRESETS = [
  { id: "minimal", name: "Minimal", type: "preset", src: null },
  { id: "brand-artwork", name: "Brand Artwork", type: "preset", src: null },
  ...ANIMATED_BACKGROUNDS,
  { id: "learning", name: "Learning", type: "preset", src: "/images/pages/login-learning-concept.png" },
  ...DEPARTMENT_BACKGROUNDS.map((background) => ({ ...background, type: "preset" })),
];
const DEFAULT_BRANDING = {
  logoLight: null,
  logoDark: null,
  background: { id: "brand-artwork", type: "preset", src: null, name: "Brand Artwork" },
  backgrounds: BRANDING_PRESETS,
  opacity: 0.23,
  position: "center",
  fit: "cover",
  fontFamily: "Kanit",
};

function validateBranding(data: unknown) {
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new BadRequestError("Invalid branding settings");
  const value = data as Record<string, unknown>;
  let totalUploadBytes = 0;
  const validateImage = (image: unknown, countTowardsUploadQuota = true) => {
    if (image == null) return;
    if (typeof image !== "string" || !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(image)) {
      throw new BadRequestError("Only PNG, JPEG, and WebP images are supported");
    }
    const [header, encoded] = image.split(",");
    if (encoded.length > Math.ceil(MAX_IMAGE_BYTES * 4 / 3) + 8) throw new BadRequestError("Image exceeds 2 MB");
    const bytes = Buffer.from(encoded, "base64");
    if (countTowardsUploadQuota) {
      totalUploadBytes += bytes.byteLength;
      if (totalUploadBytes > 8 * 1024 * 1024) throw new BadRequestError("Uploaded branding images exceed the 8 MB total limit");
    }
    const mime = header.slice(5, header.indexOf(";"));
    const valid = mime === "image/png" ? bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
      : mime === "image/jpeg" ? bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
      : bytes.subarray(0, 4).toString() === "RIFF" && bytes.subarray(8, 12).toString() === "WEBP";
    if (!valid) throw new BadRequestError("Image content does not match its file type");
  };
  validateImage(value.logoLight);
  validateImage(value.logoDark);
  const backgrounds = value.backgrounds;
  if (!Array.isArray(backgrounds) || backgrounds.length > BRANDING_PRESETS.length + MAX_UPLOAD_BACKGROUND_COUNT) throw new BadRequestError("Invalid background gallery");
  const uploads = [];
  const seenIds = new Set<string>();
  for (const item of backgrounds) {
    if (!item || typeof item !== "object") throw new BadRequestError("Invalid background item");
    const background = item as Record<string, unknown>;
    if (typeof background.id !== "string" || typeof background.name !== "string" || !["preset", "upload"].includes(String(background.type))) {
      throw new BadRequestError("Invalid background metadata");
    }
    if (seenIds.has(background.id)) throw new BadRequestError("Duplicate background id");
    seenIds.add(background.id);
    if (background.type === "preset") {
      const preset = BRANDING_PRESETS.find((entry) => entry.id === background.id);
      if (!preset || background.src !== preset.src) throw new BadRequestError("Unknown or modified background preset");
      continue;
    }
    if (BRANDING_PRESETS.some((preset) => preset.id === background.id)) throw new BadRequestError("Upload id conflicts with a background preset");
    validateImage(background.src);
    uploads.push({ id: background.id, name: background.name, type: "upload", src: background.src });
  }
  if (uploads.length > MAX_UPLOAD_BACKGROUND_COUNT) throw new BadRequestError("The upload gallery is limited to 8 images");
  const canonicalBackgrounds = [...BRANDING_PRESETS, ...uploads];
  const requestedBackground = value.background as Record<string, unknown> | null;
  const selectedBackground = requestedBackground && typeof requestedBackground.id === "string"
    ? canonicalBackgrounds.find((item) => item.id === requestedBackground.id)
    : undefined;
  if (!selectedBackground) {
    throw new BadRequestError("Selected background is not in the gallery");
  }
  if (typeof value.fontFamily !== "string" || !ALLOWED_FONTS.includes(value.fontFamily)) throw new BadRequestError("Unsupported Thai font");
  if (typeof value.opacity !== "number" || value.opacity < 0 || value.opacity > 1) throw new BadRequestError("Invalid background opacity");
  if (!['center', 'top', 'bottom', 'left', 'right'].includes(String(value.position))) throw new BadRequestError("Invalid background position");
  if (!['cover', 'contain', 'auto'].includes(String(value.fit))) throw new BadRequestError("Invalid background fit");
  return { ...value, backgrounds: canonicalBackgrounds, background: selectedBackground };
}

export abstract class SystemSettingsService {
  static async getSettings() {
    let setting = await prisma.systemSetting.findFirst({
      where: { key: "system_config" },
    });

    if (!setting) {
      setting = await prisma.systemSetting.create({
        data: {
          key: "system_config",
          collegeAcronym: "COLLEGE",
          collegeName: "วิทยาลัย",
          collegeNameEn: "Technical College",
          securityEmail: "security@college.ac.th",
          primaryDataResidency: "วิทยาลัย",
          primaryServerDetail: "วิทยาลัย Server",
          drRegion: "ภูมิภาคเอเชียตะวันออกเฉียงใต้ (Southeast Asia Cloud Region)",
          systemUptime: "99.98%",
          latestAuditCycle: "มิถุนายน 2026 (Q2 2026 Audit Cycle)",
          latestAuditMonth: "มิถุนายน 2026",
          branding: DEFAULT_BRANDING,
        },
      });
    }

    return setting;
  }

  static async getBranding() {
    const setting = await this.getSettings();
    const saved = (setting.branding as Record<string, unknown> | null) ?? {};
    const savedBackgrounds = Array.isArray(saved.backgrounds) ? saved.backgrounds : [];
    const uploads = savedBackgrounds.filter((item) => item && typeof item === "object" && (item as Record<string, unknown>).type === "upload");
    const backgrounds = [...BRANDING_PRESETS, ...uploads];
    const savedSelection = saved.background && typeof saved.background === "object" ? saved.background as Record<string, unknown> : undefined;
    const background = backgrounds.find((item) => item.id === savedSelection?.id) ?? DEFAULT_BRANDING.background;
    return { ...DEFAULT_BRANDING, ...saved, backgrounds, background };
  }

  static async updateBranding(data: unknown, userId?: string) {
    const branding = validateBranding(data);
    const setting = await this.getSettings();
    return prisma.systemSetting.update({ where: { id: setting.id }, data: { branding: branding as object, updatedBy: userId } });
  }

  static async updateSettings(data: Record<string, any>, userId?: string) {
    const existing = await this.getSettings();

    return prisma.systemSetting.update({
      where: { id: existing.id },
      data: {
        ...(data.collegeAcronym && { collegeAcronym: data.collegeAcronym }),
        ...(data.collegeName && { collegeName: data.collegeName }),
        ...(data.collegeNameEn && { collegeNameEn: data.collegeNameEn }),
        ...(data.securityEmail && { securityEmail: data.securityEmail }),
        ...(data.primaryDataResidency && { primaryDataResidency: data.primaryDataResidency }),
        ...(data.primaryServerDetail && { primaryServerDetail: data.primaryServerDetail }),
        ...(data.drRegion && { drRegion: data.drRegion }),
        ...(data.systemUptime && { systemUptime: data.systemUptime }),
        ...(data.latestAuditCycle && { latestAuditCycle: data.latestAuditCycle }),
        ...(data.latestAuditMonth && { latestAuditMonth: data.latestAuditMonth }),
        updatedBy: userId,
      },
    });
  }
}
