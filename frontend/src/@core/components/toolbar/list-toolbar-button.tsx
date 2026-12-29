import { CONTROL_DENSITY } from '@/@core/theme/tokens';

/** ปุ่มของหน้ารายการ (เช่น ListAddButton ใน PageHeader actions) สูงตาม compact density บน desktop (36px) และอย่างน้อย 44px บนมือถือ (WCAG 2.5.5) และเต็มความกว้างบนมือถือ */
export const toolbarButtonSx = {
  minHeight: { xs: CONTROL_DENSITY.button.mobile, sm: CONTROL_DENSITY.button.compact },
  width: { xs: '100%', sm: 'auto' },
  whiteSpace: 'nowrap',
  flexShrink: 0,
};
