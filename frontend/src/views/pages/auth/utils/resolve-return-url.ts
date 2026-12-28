const DEFAULT_LANDING_PATH = '/home';

/** Resolves where to go after login, accepting only paths on this origin so a crafted `returnUrl` cannot leave the site. */
export const resolveReturnUrl = (returnUrl: string | null, origin: string): string => {
  if (!returnUrl?.startsWith('/') || returnUrl === '/') return DEFAULT_LANDING_PATH;

  try {
    // Browsers read `/\host` as `//host`, so compare the parsed origin instead of the raw prefix.
    const url = new URL(returnUrl, origin);
    return url.origin === origin ? url.href : DEFAULT_LANDING_PATH;
  } catch {
    return DEFAULT_LANDING_PATH;
  }
};
