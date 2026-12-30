const LOCALHOST_HOSTNAME_RE = /^(localhost|127\.0\.0\.1)$/;

/** ตรวจสอบ Origin สำหรับ CORS โดยเทียบ hostname แบบตรงตัวหรือ subdomain เท่านั้น เพื่อป้องกัน bypass จาก endsWith */
export const isAllowedCorsOrigin = (
  origin: string | null,
  allowedDomains: string[],
  devOrigins: string[],
): boolean => {
  if (!origin) return true;

  let parsed: URL;
  try {
    parsed = new URL(origin);
  } catch {
    return false;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return false;
  }

  const normalizedOrigin = parsed.origin.toLowerCase();
  const hostname = parsed.hostname.toLowerCase();

  if (LOCALHOST_HOSTNAME_RE.test(hostname)) {
    return true;
  }

  if (devOrigins.some((allowed) => allowed.trim().replace(/\/+$/, "").toLowerCase() === normalizedOrigin)) {
    return true;
  }

  return allowedDomains.some((rawDomain) => {
    const domain = rawDomain.trim().replace(/^\.+/, "").toLowerCase();
    if (!domain) return false;
    return hostname === domain || hostname.endsWith(`.${domain}`);
  });
};
