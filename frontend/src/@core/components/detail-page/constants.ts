import { APP_BAR_HEIGHT } from '@/@core/theme/tokens/layout';

/** ความกว้างคอลัมน์นำทางฝั่งซ้าย และความสูงแถบนำทางแนวนอนบนจอแคบ */
export const DETAIL_NAV = { width: 200, mobileHeight: 52 } as const;

const NAV_BOTTOM_GAP = 8;
export const DESKTOP_TOP_OFFSET = 16;

/** ระยะ top ของแถบ scroll spy เผื่อ app bar และแถบนำทางแนวนอนบนจอแคบ */
export const SCROLL_SPY_TOP = APP_BAR_HEIGHT.desktop + DETAIL_NAV.mobileHeight;

/** ระยะ scroll-margin-top ของแต่ละ section เผื่อ app bar และแถบนำทาง sticky ตามช่วงจอ */
export const DETAIL_SECTION_SCROLL_MARGIN_TOP = {
  phone: `calc(${APP_BAR_HEIGHT.mobile}px + ${DETAIL_NAV.mobileHeight}px + ${NAV_BOTTOM_GAP}px)`,
  tablet: `calc(${APP_BAR_HEIGHT.desktop}px + ${DETAIL_NAV.mobileHeight}px + ${NAV_BOTTOM_GAP}px)`,
  desktop: `calc(${APP_BAR_HEIGHT.desktop}px + ${DESKTOP_TOP_OFFSET}px)`,
} as const;
