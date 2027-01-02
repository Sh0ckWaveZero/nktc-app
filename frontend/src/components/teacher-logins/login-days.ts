import { format, parseISO } from 'date-fns';
import { th } from 'date-fns/locale';

import type { TeacherLoginDay, TeacherLoginHistory } from '@/hooks/queries/useTeachers';

/** จำนวนครั้งต่ำสุดของความเข้มระดับ 1 ถึง 4 */
export const LEVEL_MINIMUMS = [1, 3, 6, 10];

export interface LoginDay extends TeacherLoginDay {
  /** 0 คือไม่ได้ใช้งาน 4 คือใช้งานมากที่สุด */
  level: number;
  /** มีแต่ครั้งที่ลงชื่อเข้าใช้ไม่สำเร็จ */
  isFailedOnly: boolean;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** ทุกวันในช่วง เรียงจากเก่าไปใหม่ รวมวันที่ไม่มีบันทึก */
export const getLoginDays = ({ from, to, days }: TeacherLoginHistory): LoginDay[] => {
  const recorded = new Map(days.map((day) => [day.date, day]));
  const start = Date.parse(from);
  const length = Math.round((Date.parse(to) - start) / DAY_MS) + 1;

  return Array.from({ length }, (_, index) => {
    const date = new Date(start + index * DAY_MS).toISOString().slice(0, 10);
    const day = recorded.get(date) ?? { date, logins: [], actionCount: 0, failedCount: 0 };
    const useCount = day.logins.length + day.actionCount;

    return {
      ...day,
      level: LEVEL_MINIMUMS.filter((minimum) => useCount >= minimum).length,
      isFailedOnly: useCount === 0 && day.failedCount > 0,
    };
  });
};

// A shorter first month has no room for its name before the next one
const MIN_LABEL_WEEKS = 3;

/** ชื่อเดือนเหนือสัปดาห์ที่มีวันแรกของเดือนนั้น */
export const getMonthLabels = (days: Pick<LoginDay, 'date'>[], firstWeekday: number) => {
  const labels = days.flatMap(({ date }, index) =>
    index === 0 || date.endsWith('-01')
      ? [
          {
            key: date.slice(0, 7),
            label: format(parseISO(date), 'LLL', { locale: th }),
            week: Math.floor((firstWeekday + index) / 7),
          },
        ]
      : [],
  );

  return labels.length > 1 && labels[1].week < MIN_LABEL_WEEKS ? labels.slice(1) : labels;
};
