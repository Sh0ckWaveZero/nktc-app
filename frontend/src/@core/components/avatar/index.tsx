import { Box } from '@mui/material';
import type { SystemStyleObject } from '@mui/system';
import type { Theme } from '@mui/material/styles';
import {
  memo,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
  type SyntheticEvent,
} from 'react';
import CustomAvatar from '@/@core/components/mui/avatar';
import { apiConfig } from '@/configs/api';
import { getInitials } from '@/@core/utils/get-initials';
import { getAvatarColor } from '@/@core/utils/get-avatar-color';

interface RenderAvatarProps {
  row: any;
  customStyle?: any;
}

interface AvatarPhotoProps {
  src: string;
  alt: string;
  initials: string;
  color: ComponentProps<typeof CustomAvatar>['color'];
  customStyle: SystemStyleObject<Theme>;
  /** Shown instead of the photo when it cannot be loaded. */
  fallback: ReactNode;
}

/** Loads the photo once it nears the viewport and fades it in over the initials. */
const AvatarPhoto = ({ src, alt, initials, color, customStyle, fallback }: AvatarPhotoProps) => {
  const [status, setStatus] = useState<'waiting' | 'loading' | 'loaded' | 'failed'>('waiting');
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStatus('loading');
          observer.disconnect();
        }
      },
      {
        root: null,
        rootMargin: '50px', // Start loading 50px before entering viewport
        threshold: 0.01, // Trigger as soon as any part is visible
      },
    );

    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  if (status === 'failed') {
    return fallback;
  }

  const isLoaded = status === 'loaded';

  return (
    <Box ref={containerRef} sx={{ position: 'relative', display: 'inline-block', ...customStyle }}>
      {/* Show initials as fallback (always visible behind image) */}
      <CustomAvatar
        skin='light'
        color={color}
        sx={{
          ...customStyle,
          position: 'absolute',
          top: 0,
          left: 0,
          zIndex: 0,
        }}
      >
        {initials}
      </CustomAvatar>
      {status === 'waiting' ? null : (
        <CustomAvatar
          src={src}
          sx={{
            ...customStyle,
            position: 'relative',
            zIndex: 1,
            opacity: isLoaded ? 1 : 0,
            transition: isLoaded ? 'opacity 0.15s ease-in' : 'none',
          }}
          alt={alt}
          slotProps={{
            img: {
              onError: () => setStatus('failed'),
              onLoad: (event: SyntheticEvent<HTMLImageElement>) => {
                const { naturalWidth, naturalHeight } = event.currentTarget;
                // The avatar proxy answers 404 and 429 with a 1x1 transparent GIF.
                const isPlaceholder = naturalWidth === 1 && naturalHeight === 1;
                setStatus(isPlaceholder ? 'failed' : 'loaded');
              },
              loading: 'lazy',
              decoding: 'async',
            },
          }}
        />
      )}
    </Box>
  );
};

const RenderAvatar = memo((props: RenderAvatarProps) => {
  const {
    row,
    customStyle = {
      mr: 3,
      width: 40,
      height: 40,
    },
  } = props;

  // Memoize avatar URL and initials
  const avatarUrl = useMemo(() => row?.avatar || '', [row?.avatar]);
  const initials = useMemo(
    () => getInitials((row?.firstName || '') + ' ' + (row?.lastName || '')),
    [row?.firstName, row?.lastName],
  );

  // Get avatar color from theme - use row.avatarColor if provided, otherwise generate from ID/name
  const avatarColor = useMemo(() => {
    if (row?.avatarColor) {
      return row.avatarColor;
    }
    // Generate color based on ID or name for consistency
    return getAvatarColor(row?.id || row?.studentId, row?.firstName + ' ' + row?.lastName);
  }, [row?.avatarColor, row?.id, row?.studentId, row?.firstName, row?.lastName]);

  // Normalize URL - use Next.js API route for caching when possible
  // Also check client-side cache to prevent duplicate requests
  const normalizedUrl = useMemo(() => {
    if (!avatarUrl) return null;

    // Allow data URLs
    if (avatarUrl.startsWith('data:image/')) return avatarUrl;

    // Extract statics path from URL
    let staticsPath: string | null = null;

    // Handle relative URLs
    if (avatarUrl.startsWith('/statics/')) {
      staticsPath = avatarUrl.replace('/statics/', '');
    } else if (avatarUrl.startsWith(`${apiConfig.basePath}/statics/`)) {
      staticsPath = avatarUrl.replace(`${apiConfig.basePath}/statics/`, '');
    }
    // Handle absolute URLs
    else {
      try {
        const urlObj = new URL(avatarUrl);
        if (urlObj.pathname.startsWith('/statics/')) {
          staticsPath = urlObj.pathname.replace('/statics/', '');
        } else if (urlObj.pathname.startsWith('/api/statics/')) {
          staticsPath = urlObj.pathname.replace('/api/statics/', '');
        }
      } catch {
        // If parsing fails, continue with original URL
      }
    }

    // If we found a statics path, use Next.js API route for caching
    if (staticsPath) {
      const proxyUrl = `/api/avatar-proxy/statics/${staticsPath}`;

      // Use browser's native caching instead of manual cache
      // The API route sets Cache-Control headers, so browser will handle caching
      // We only track failed requests to prevent spam retries
      return proxyUrl;
    }

    // Fallback to original URL handling
    if (avatarUrl.startsWith('/')) {
      if (avatarUrl.startsWith('/statics/')) {
        return apiConfig.staticsUrl(avatarUrl);
      }

      return avatarUrl;
    }

    // Use absolute URL as-is for other cases
    return avatarUrl;
  }, [avatarUrl]);

  const initialsAvatar = (
    <CustomAvatar skin='light' color={avatarColor} sx={customStyle}>
      {initials}
    </CustomAvatar>
  );

  if (!normalizedUrl) {
    return initialsAvatar;
  }

  return (
    <AvatarPhoto
      key={avatarUrl}
      src={normalizedUrl}
      alt={`${row?.firstName} ${row?.lastName}`}
      initials={initials}
      color={avatarColor}
      customStyle={customStyle}
      fallback={initialsAvatar}
    />
  );
});

RenderAvatar.displayName = 'RenderAvatar';

export default RenderAvatar;
