const TEACHER_LIST = '/apps/teacher/list';
const USER_LIST = '/apps/user/list';

/** รับเฉพาะเส้นทางในแอปและไม่วนกลับหน้าโปรไฟล์ผู้ใช้ */
export const userReturnPath = (source?: string | null, fallback: string = TEACHER_LIST): string => {
  if (!source || !/^\/(apps\/|home(?:[/?#]|$))/.test(source) || source.includes('\\')) return fallback;
  const url = new URL(source, 'https://local.invalid');
  if (url.origin !== 'https://local.invalid' || url.pathname.startsWith('/apps/user/view/')) return fallback;
  if (!url.pathname.startsWith('/apps/') && !/^\/home\/?$/.test(url.pathname)) return fallback;
  return url.pathname + url.search + url.hash;
};

/** ส่งหน้าต้นทางพร้อมตัวกรองไปกับลิงก์หน้าข้อมูลผู้ใช้ */
export const userProfileHref = (id: string, options?: { from?: 'users'; returnTo?: string | null }): string => {
  const path = '/apps/user/view/' + encodeURIComponent(id);
  const params = new URLSearchParams();
  if (options?.from) {
    params.set('from', options.from);
  }
  const fallback = options?.from === 'users' ? USER_LIST : TEACHER_LIST;
  const target = userReturnPath(options?.returnTo, fallback);
  if (target !== fallback) {
    params.set('returnTo', target);
  }
  const query = params.toString();
  return query ? `${path}?${query}` : path;
};
