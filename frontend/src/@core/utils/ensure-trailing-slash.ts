const FILE_EXTENSION_PATTERN = /\/[^/]+\.[a-z0-9]+$/i;

/** เติม trailing slash ก่อน query/hash เพื่อให้ตรงกับ Next.js trailingSlash: true และลดการ redirect 308 */
export const ensureTrailingSlash = (url: string): string => {
  if (!url) return url;

  if (/^https?:\/\//i.test(url)) {
    const parsed = new URL(url);
    if (parsed.pathname.endsWith('/') || FILE_EXTENSION_PATTERN.test(parsed.pathname)) {
      return url;
    }
    parsed.pathname = `${parsed.pathname}/`;
    return parsed.toString();
  }

  const match = url.match(/^([^?#]+)([?#].*)?$/);
  if (!match) return url;

  const [, pathname, suffix = ''] = match;
  if (pathname.endsWith('/') || FILE_EXTENSION_PATTERN.test(pathname)) {
    return url;
  }
  return `${pathname}/${suffix}`;
};
