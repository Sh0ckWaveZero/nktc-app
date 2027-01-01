import { NextRequest, NextResponse } from 'next/server';

import { readAuthTokens } from '@/server/auth-cookies';
import { backendServerConfig } from '@/server/backend';

// A photo may only be read by someone who is signed in, so no response is shared between users.
export const dynamic = 'force-dynamic';

const PLACEHOLDER_GIF = Uint8Array.from(
  Buffer.from('R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICBAEAOw==', 'base64'),
);

/**
 * Answers that only mean "no photo to show". The avatar swaps the 1x1 image for the initials,
 * and a 200 keeps the browser from logging an error for every student in a list.
 */
const PLACEHOLDER_REASONS: Record<number, string> = {
  401: 'unauthorized',
  404: 'not-found',
  429: 'rate-limited',
};

const placeholderResponse = (reason: string) =>
  new NextResponse(PLACEHOLDER_GIF, {
    headers: { 'Cache-Control': 'no-store', 'Content-Type': 'image/gif', 'X-Avatar-Status': reason },
  });

/** Serves an avatar from the backend with the session of the signed-in user. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  try {
    const { path } = await params;
    const imagePath = path.join('/');

    if (imagePath.includes('..') || imagePath.includes('?') || !imagePath.startsWith('statics/')) {
      return new NextResponse('Invalid path', { status: 400 });
    }

    const { token } = readAuthTokens(request);
    if (!token) return placeholderResponse(PLACEHOLDER_REASONS[401]);

    const response = await fetch(backendServerConfig.url(imagePath), {
      cache: 'no-store',
      headers: {
        Accept: 'image/webp,image/avif,image/png,image/jpeg,image/gif,*/*',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const reason = PLACEHOLDER_REASONS[response.status];
      return reason ? placeholderResponse(reason) : new NextResponse('Image not found', { status: response.status });
    }

    return new NextResponse(response.body, {
      headers: {
        'Cache-Control': 'private, max-age=3600',
        'Content-Type': response.headers.get('content-type') || 'image/webp',
        // Another account on the same browser must not get this copy.
        Vary: 'Cookie',
      },
    });
  } catch (error) {
    console.error('Avatar proxy error:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
