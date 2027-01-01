export interface ClientInfo {
  name: string;
  isMobile: boolean;
}

// Order matters: Edge, Opera, Samsung and LINE also carry "Chrome" or "Safari" in their user agent.
const BROWSERS: [RegExp, string][] = [
  [/\bLine\//i, 'LINE'],
  [/Edg(e|A|iOS)?\//, 'Edge'],
  [/OPR\/|Opera/, 'Opera'],
  [/SamsungBrowser\//, 'Samsung Internet'],
  [/Firefox\/|FxiOS\//, 'Firefox'],
  [/Chrome\/|CriOS\//, 'Chrome'],
  [/Safari\//, 'Safari'],
];

// iPhone agents mention "Mac OS X" and Android agents mention "Linux", so the phones come first.
const SYSTEMS: [RegExp, string][] = [
  [/iPhone/, 'iPhone'],
  [/iPad/, 'iPad'],
  [/Android/, 'Android'],
  [/Windows/, 'Windows'],
  [/Mac OS X|Macintosh/, 'macOS'],
  [/CrOS/, 'ChromeOS'],
  [/Linux/, 'Linux'],
];

const findName = (names: [RegExp, string][], text: string) => names.find(([pattern]) => pattern.test(text))?.[1];

/** Turns a stored user agent into a short name such as "Chrome บน Windows". */
export const describeClient = (userAgent?: string | null, device?: string | null): ClientInfo | null => {
  const text = userAgent?.trim() ?? '';
  const system = device?.trim() || findName(SYSTEMS, text);
  const browser = findName(BROWSERS, text);
  const isMobile = /iPhone|iPad|Android|Mobile/.test(`${text} ${system ?? ''}`);

  if (browser && system) return { name: `${browser} บน ${system}`, isMobile };
  if (browser ?? system) return { name: (browser ?? system) as string, isMobile };

  return text ? { name: 'ไม่รู้จักอุปกรณ์', isMobile } : null;
};
