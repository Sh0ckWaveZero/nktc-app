import { useState, useEffect } from 'react';
import { apiConfig } from '@/configs/api';
import { useImageCacheStore } from '@/store/image-cache';

interface UseImageQueryReturn {
  isLoading: boolean;
  image: string | null;
  error: Error | null;
}

interface ImageResult {
  /** The URL this result belongs to. A result for another URL means the new one is still loading. */
  url: string;
  image: string;
  error: Error | null;
}

const DEFAULT_AVATAR = '/images/avatars/1.png';
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const LOAD_TIMEOUT_MS = 5000;

/**
 * Old records store absolute file URLs on a retired API host
 * (e.g. https://api.nktc-stu.com/statics/goodness-individual/images/<hash>.webp).
 * Keep only the /statics path so the file is fetched through our own API proxy.
 */
export const toStaticsPathIfAbsolute = (url: string): string => {
  if (!/^https?:\/\//i.test(url)) {
    return url;
  }

  try {
    const { pathname } = new URL(url);
    return pathname.startsWith('/statics/') ? pathname : url;
  } catch {
    return url;
  }
};

const normalizeImageUrl = (url: string): string => {
  if (!url || url === DEFAULT_AVATAR || url.startsWith('data:image/')) {
    return url;
  }

  if (url.startsWith('/api/')) {
    return url;
  }

  if (url.startsWith('/statics/')) {
    return apiConfig.browserUrl(url);
  }

  if (url.startsWith('/')) {
    return url;
  }

  return apiConfig.browserUrl(url);
};

/**
 * Validates that the URL is safe to load
 * Only allows relative URLs (from our API), URLs from our own server, data URLs (from user uploads), or the default avatar
 */
const isValidImageUrl = (url: string): boolean => {
  if (!url) return false;

  // Allow relative URLs (starting with /)
  if (url.startsWith('/')) return true;

  // Allow URLs from our own API server
  if (apiConfig.legacyApiUrl && url.startsWith(apiConfig.legacyApiUrl)) return true;

  if (apiConfig.appUrl) {
    try {
      const appUrl = new URL(apiConfig.appUrl);
      const imageUrl = new URL(url);

      if (appUrl.origin === imageUrl.origin) {
        return true;
      }
    } catch {
      // Ignore invalid absolute URLs and continue with other checks
    }
  }

  if (url === DEFAULT_AVATAR) return true;

  // Allow data URLs (safe for user-uploaded images)
  if (url.startsWith('data:image/')) return true;

  // Block everything else (external URLs, javascript: URLs, etc)
  return false;
};

/** Reads the image from a response and rejects anything we do not display. */
const readImageBlob = async (response: Response): Promise<Blob> => {
  if (!response.ok) {
    throw new Error(`Failed to fetch image: ${response.status}`);
  }

  const imageBlob = await response.blob();
  const contentType = response.headers.get('content-type') || imageBlob.type;

  if (!ALLOWED_IMAGE_TYPES.includes(contentType)) {
    console.warn(`Invalid content type: ${contentType}`);
    throw new Error('Invalid image format');
  }

  if (imageBlob.size > MAX_IMAGE_SIZE) {
    console.warn(`Image too large: ${imageBlob.size} bytes`);
    throw new Error('Image file too large');
  }

  return imageBlob;
};

const toLoadError = (error: unknown): Error => {
  if (!(error instanceof Error)) return new Error('Failed to fetch image');
  return error.name === 'AbortError' ? new Error('Image loading timeout') : error;
};

/**
 * Zustand-based image loading hook with caching
 * - Persistent cache with 1-hour TTL for successful loads
 * - Error tracking with 5-minute TTL (prevents spam retries)
 * - Image validation (type, size)
 * - Security URL validation
 * - Graceful fallback to default avatar on error
 *
 * @param url - Image URL to fetch
 * @returns Object with loading state, image blob URL, and error info
 */
const useImageQuery = (url: string): UseImageQueryReturn => {
  const [result, setResult] = useState<ImageResult | null>(null);

  // Zustand store for caching
  const { getImage, setImage: cacheImage, setError: cacheError, getError } = useImageCacheStore();

  useEffect(() => {
    const controller = new AbortController();
    let isStale = false;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const show = (image: string, error: Error | null = null) => setResult({ url, image, error });

    const loadImage = async () => {
      if (!url || url === DEFAULT_AVATAR) {
        show(DEFAULT_AVATAR);
        return;
      }

      const sourceUrl = toStaticsPathIfAbsolute(url);

      if (!isValidImageUrl(sourceUrl)) {
        console.warn(`Invalid image URL blocked: ${url}`);
        show(DEFAULT_AVATAR, new Error('Invalid image URL'));
        return;
      }

      if (url.startsWith('data:image/')) {
        show(url);
        return;
      }

      const cachedImage = getImage(url);
      if (cachedImage) {
        show(cachedImage);
        return;
      }

      const cachedError = getError(url);
      if (cachedError) {
        show(DEFAULT_AVATAR, cachedError);
        return;
      }

      timeoutId = setTimeout(() => controller.abort(), LOAD_TIMEOUT_MS);

      try {
        const response = await fetch(normalizeImageUrl(sourceUrl), {
          headers: { Accept: 'image/webp,image/avif,image/png,image/jpeg,image/gif,*/*' },
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        const imageBlob = await readImageBlob(response);
        const objectUrl = URL.createObjectURL(imageBlob);
        // The cache owns the object URL, so it is stored even when this effect is already stale.
        cacheImage(url, objectUrl);
        if (!isStale) show(objectUrl);
      } catch (error) {
        clearTimeout(timeoutId);
        // Leaving the page aborts the request too. That is not a failure of the image.
        if (isStale) return;
        const loadError = toLoadError(error);
        cacheError(url, loadError);
        show(DEFAULT_AVATAR, loadError);
      }
    };

    loadImage();

    return () => {
      isStale = true;
      controller.abort();
      clearTimeout(timeoutId);
    };
  }, [url, getImage, getError, cacheImage, cacheError]);

  const isLoading = !result || result.url !== url;

  return {
    isLoading,
    image: result?.image ?? DEFAULT_AVATAR,
    error: isLoading ? null : result?.error ?? null,
  };
};

export default useImageQuery;
