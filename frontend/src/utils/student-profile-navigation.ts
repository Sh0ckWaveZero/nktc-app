const LIST = '/apps/student/list';

/** รับเฉพาะเส้นทางในแอปและไม่วนกลับหน้าโปรไฟล์ */
export const studentReturnPath = (source?: string | null): string => {
  if (!source || !/^\/(apps\/|home(?:[/?#]|$))/.test(source) || source.includes('\\')) return LIST;
  const url = new URL(source, 'https://local.invalid');
  if (url.origin !== 'https://local.invalid' || url.pathname.startsWith('/apps/student/view/')) return LIST;
  if (!url.pathname.startsWith('/apps/') && !/^\/home\/?$/.test(url.pathname)) return LIST;
  return url.pathname + url.search + url.hash;
};

/** ส่งหน้าต้นทางไปกับลิงก์เพื่อรองรับการเปิดแท็บใหม่ */
export const studentProfileHref = (key: string, source?: string | null): string => {
  const path = '/apps/student/view/' + encodeURIComponent(key);
  const target = studentReturnPath(source);
  return target === LIST ? path : path + '?returnTo=' + encodeURIComponent(target);
};
