'use client';

import { useEffect, useState } from 'react';

import { SCROLL_SPY_TOP } from '@/@core/components/detail-page/constants';

const SCROLL_SPY_ROOT_MARGIN = `-${SCROLL_SPY_TOP}px 0px -66% 0px`;

/** ติดตาม section ที่กำลังมองเห็นแล้วคืน id ของ section ปัจจุบัน ถ้าไม่รองรับ IntersectionObserver จะใช้ id แรก */
const useScrollSpy = (ids: string[]): string | undefined => {
  const [activeId, setActiveId] = useState<string | undefined>(() => ids[0]);
  const idsKey = ids.join('|');

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.IntersectionObserver === 'undefined') {
      return;
    }
    const targets = idsKey
      .split('|')
      .map((sectionId) => document.getElementById(sectionId))
      .filter((element): element is HTMLElement => element !== null);
    if (targets.length === 0) {
      return;
    }
    const intersectingIds = new Set<string>();
    const observer = new window.IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            intersectingIds.add(entry.target.id);
          } else {
            intersectingIds.delete(entry.target.id);
          }
        });
        const nextActiveId = idsKey.split('|').find((sectionId) => intersectingIds.has(sectionId));
        if (nextActiveId) {
          setActiveId(nextActiveId);
        }
      },
      { rootMargin: SCROLL_SPY_ROOT_MARGIN, threshold: 0 },
    );
    targets.forEach((target) => observer.observe(target));
    return () => {
      observer.disconnect();
    };
  }, [idsKey]);

  return activeId && ids.includes(activeId) ? activeId : ids[0];
};

export default useScrollSpy;
