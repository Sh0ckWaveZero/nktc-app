export const PRIVACY_POLICY_VERSION = "2026-12-30";

export const CONSENT_PURPOSES = [
  {
    key: "essential_education",
    title: "การจัดการศึกษาและการดูแลช่วยเหลือผู้เรียน",
    description:
      "ข้อมูลพื้นฐาน รหัสนักเรียน การเช็คชื่อ การเข้าร่วมกิจกรรม และคะแนนความประพฤติที่จำเป็นต่อภารกิจของสถานศึกษา (ฐานภารกิจเพื่อประโยชน์สาธารณะ/สัญญา)",
    required: true,
    isSensitive: false,
  },
  {
    key: "sensitive_sdq",
    title: "แบบประเมินคัดกรองสุขภาพจิตและพฤติกรรม (SDQ)",
    description:
      "การเก็บรวบรวมและประเมินผลแบบคัดกรอง SDQ เพื่อการแนะแนวและช่วยเหลือผู้เรียนรายบุคคล (ข้อมูลอ่อนไหวตาม PDPA มาตรา 26)",
    required: false,
    isSensitive: true,
  },
  {
    key: "home_visit_media",
    title: "รูปถ่ายและพิกัดจากการเยี่ยมบ้านนักเรียน",
    description:
      "การจัดเก็บรูปภาพประกอบการเยี่ยมบ้านและตำแหน่งที่ตั้งบ้านพักเพื่อสนับสนุนทุนการศึกษาและการดูแลช่วยเหลือผู้เรียน",
    required: false,
    isSensitive: true,
  },
  {
    key: "health_blood_type",
    title: "ข้อมูลหมู่เลือดสำหรับเหตุฉุกเฉิน",
    description:
      "การจัดเก็บหมู่เลือดเพื่อใช้ในกรณีเจ็บป่วยหรือเหตุฉุกเฉินภายในสถานศึกษา (ข้อมูลสุขภาพตาม PDPA มาตรา 26)",
    required: false,
    isSensitive: true,
  },
] as const;

export type ConsentPurposeKey = (typeof CONSENT_PURPOSES)[number]["key"];

export const VALID_CONSENT_PURPOSES = new Set<string>(CONSENT_PURPOSES.map((p) => p.key));

export const DSAR_TYPES = [
  "ACCESS",
  "PORTABILITY",
  "RECTIFICATION",
  "ERASURE",
  "OBJECTION",
] as const;

export type DsarType = (typeof DSAR_TYPES)[number];

export const DSAR_STATUSES = [
  "PENDING",
  "IN_PROGRESS",
  "COMPLETED",
  "REJECTED",
] as const;

export type DsarStatus = (typeof DSAR_STATUSES)[number];

export const RETENTION_POLICIES = [
  { dataCategory: "ข้อมูลทะเบียนนักเรียนและประวัติการเรียน", duration: "ตลอดระยะเวลาที่ศึกษา และเก็บรักษาตามระเบียบงานทะเบียนของสถานศึกษา" },
  { dataCategory: "บันทึกการเช็คชื่อ กิจกรรม และคะแนนความดี/พฤติกรรม", duration: "แยกเก็บตามปีการศึกษา และเก็บรักษาไม่เกิน 5 ปีหลังจบการศึกษา" },
  { dataCategory: "ข้อมูลเยี่ยมบ้าน รูปภาพ และผลประเมิน SDQ", duration: "เก็บรักษาเฉพาะเท่าที่จำเป็นต่อการดูแลช่วยเหลือผู้เรียน และลบเมื่อพ้นความจำเป็นหรือจบการศึกษาเกิน 2 ปี" },
  { dataCategory: "ประวัติการใช้งานและบันทึกความปลอดภัย (AuditLog)", duration: "เก็บรักษาไม่น้อยกว่า 90 วันตาม พ.ร.บ. คอมพิวเตอร์ฯ และไม่เกิน 2 ปี" },
] as const;

export const ESSENTIAL_COOKIES = [
  { name: "nktc_access", purpose: "เก็บสิทธิ์การเข้าสู่ระบบ (HttpOnly, SameSite=Strict)", duration: "สูงสุด 7 วัน (token หมดอายุทุก 15 นาที)" },
  { name: "nktc_refresh", purpose: "ต่ออายุการเข้าสู่ระบบอย่างปลอดภัย (HttpOnly, SameSite=Strict)", duration: "สูงสุด 7 วัน" },
  { name: "nktc_session", purpose: "ระบุสถานะการมี session เพื่อแสดง UI ที่เหมาะสม (ไม่เก็บข้อมูลลับ)", duration: "สูงสุด 7 วัน" },
  { name: "nktc-auth.*", purpose: "จัดการการยืนยันตัวตนสองขั้นตอน (MFA) และ Passkey (Better Auth)", duration: "สูงสุด 7 วัน" },
] as const;
