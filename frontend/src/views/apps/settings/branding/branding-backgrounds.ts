import type { BrandingBackground } from '@/hooks/queries/useSystemSettings';

const DEPARTMENT_BACKGROUNDS: BrandingBackground[] = [
  { id: 'it', name: 'เทคโนโลยีสารสนเทศ', type: 'preset', src: '/images/pages/departments/it.png' },
  { id: 'marketing', name: 'การตลาด', type: 'preset', src: '/images/pages/departments/marketing.png' },
  { id: 'accounting', name: 'การบัญชี', type: 'preset', src: '/images/pages/departments/accounting.png' },
  { id: 'business-computing', name: 'คอมพิวเตอร์ธุรกิจ', type: 'preset', src: '/images/pages/departments/business-computing.png' },
  { id: 'machining', name: 'ช่างกลโรงงาน', type: 'preset', src: '/images/pages/departments/machining.png' },
  { id: 'construction', name: 'ช่างก่อสร้าง', type: 'preset', src: '/images/pages/departments/construction.png' },
  { id: 'welding', name: 'ช่างเชื่อมโลหะ', type: 'preset', src: '/images/pages/departments/welding.png' },
  { id: 'electrical', name: 'ช่างไฟฟ้ากำลัง', type: 'preset', src: '/images/pages/departments/electrical.png' },
  { id: 'automotive', name: 'ช่างยนต์', type: 'preset', src: '/images/pages/departments/automotive.png' },
  { id: 'electronics', name: 'ช่างอิเล็กทรอนิกส์', type: 'preset', src: '/images/pages/departments/electronics.png' },
  { id: 'languages', name: 'ภาษาต่างประเทศธุรกิจ', type: 'preset', src: '/images/pages/departments/languages.png' },
  { id: 'logistics', name: 'โลจิสติกส์', type: 'preset', src: '/images/pages/departments/logistics.png' },
  { id: 'architecture', name: 'สถาปัตยกรรม', type: 'preset', src: '/images/pages/departments/architecture.png' },
];

/** พื้นหลังที่วาดด้วยโค้ด ต้องมีชื่อเดียวกันใน `backend-elysia/src/modules/system-settings/service.ts` ไม่เช่นนั้นจะบันทึกไม่ได้ */
const ANIMATED_BACKGROUNDS: BrandingBackground[] = [
  { id: 'toolpath', name: 'เส้นทางเดินเครื่อง', type: 'preset', src: null },
  { id: 'gear-mesh', name: 'เฟืองขบกัน', type: 'preset', src: null },
  { id: 'dot-wave', name: 'คลื่นจุด', type: 'preset', src: null },
  { id: 'soft-light', name: 'แสงนุ่ม', type: 'preset', src: null },
  { id: 'circuit', name: 'ลายวงจร', type: 'preset', src: null },
  { id: 'floor-grid', name: 'ตารางสามมิติ', type: 'preset', src: null },
  { id: 'contour', name: 'เส้นชั้นความสูง', type: 'preset', src: null },
];

export const BRANDING_PRESETS: BrandingBackground[] = [
  { id: 'minimal', name: 'Minimal', type: 'preset', src: null },
  { id: 'brand-artwork', name: 'Brand Artwork', type: 'preset', src: null },
  ...ANIMATED_BACKGROUNDS,
  { id: 'learning', name: 'Learning', type: 'preset', src: '/images/pages/login-learning-concept.png' },
  ...DEPARTMENT_BACKGROUNDS,
];

export const DEPARTMENT_ARTWORK_PRESETS = DEPARTMENT_BACKGROUNDS;

/** ไม่มีไฟล์ภาพ จึงปรับตำแหน่งและการจัดวางไม่ได้ */
export const isDrawnBackground = (background: BrandingBackground): boolean => background.type === 'preset' && !background.src;
