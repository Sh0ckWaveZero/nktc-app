/**
 * Readable by the browser and holds no secret. It only tells the client that the
 * server holds HttpOnly session cookies, so it knows whether to ask for /auth/me.
 */
export const SESSION_HINT_COOKIE = 'nktc_session';

export const hasSessionHint = (): boolean =>
  typeof document !== 'undefined' &&
  document.cookie.split('; ').some((cookie) => cookie.startsWith(`${SESSION_HINT_COOKIE}=`));

/**
 * Drops what the browser stores itself, token entries from older versions included.
 * The server owns the cookies and clears them on logout or a rejected refresh.
 */
export const clearClientSession = (): void => {
  if (typeof window === 'undefined') {
    return;
  }

  ['userData', 'accessToken', 'refreshToken'].forEach((key) => window.localStorage.removeItem(key));
};
