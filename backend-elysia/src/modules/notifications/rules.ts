const providers = new Set(["fcm.googleapis.com", "updates.push.services.mozilla.com", "web.push.apple.com"]);

/** จำกัดปลายทาง Web Push ให้เป็นบริการของเบราว์เซอร์ */
export function isPushEndpoint(value: string): boolean {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === "https:" && !url.username && !url.password && !url.port &&
    (providers.has(url.hostname) || url.hostname.endsWith(".notify.windows.com"));
}
