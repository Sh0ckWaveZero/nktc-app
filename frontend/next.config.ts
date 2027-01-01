import bundleAnalyzer from '@next/bundle-analyzer';

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'false',
});

// Cross-origin origins allowed in development (comma-separated list from .env)
const allowedDevOrigins = [
  'localhost',
  '127.0.0.1',
  ...(process.env.DEV_ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
];

const nextConfig = {
  // Basic Configuration
  trailingSlash: true,
  reactStrictMode: false,
  output: process.env.NEXT_STANDALONE === 'false' ? undefined : 'standalone',

  // Cross-Origin Configuration for Development
  allowedDevOrigins,

  // Performance & Optimization
  poweredByHeader: false,
  compress: true,

  // Image Optimization
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
      },
      {
        protocol: 'https',
        hostname: 'nktc-stu.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn.nktc-stu.com',
      },
    ],
    formats: ['image/webp', 'image/avif'],
    minimumCacheTTL: 60,
  },

  async redirects() {
    return [
      {
        source: '/:path*',
        has: [
          { type: 'host', value: 'app1\\.midseelee\\.com' },
          { type: 'header', key: 'cf-visitor', value: '\\{"scheme":"http"\\}' },
        ],
        destination: 'https://app1.midseelee.com/:path*',
        permanent: false,
      },
    ];
  },

  // Headers for Security & Performance
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Content-Security-Policy',
            value: "object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
          },
        ],
      },
    ];
  },

  // Experimental Features for Next.js 16
  experimental: {
    // Optimize package imports for better performance
    optimizePackageImports: [
      // Core UI Libraries
      '@mui/material',
      '@mui/lab',
      '@mui/x-data-grid',
      '@mui/x-date-pickers',

      // Icon Libraries
      'lucide-react',

      // Form & State Management
      'react-hook-form',
      '@tanstack/react-query',
      'zustand',

      // PDF & File Processing
      'pdf-lib',
      '@pdf-lib/fontkit',

      // Animation & UI Enhancement
      'sweetalert2',

      // Utilities
      'clsx',
      'date-fns',
      'dayjs',
      'react-password-strength-bar',
    ],
  },

  // Turbopack Configuration (Next.js 16+)
  // Turbopack is now the default bundler
  // Provides 2-5x faster production builds, 10x faster Fast Refresh
  turbopack: {
    resolveAlias: {
      '@': './src',
      '@core': './src/@core',
      '@components': './src/components',
      '@layouts': './src/layouts',
      '@utils': './src/utils',
      '@hooks': './src/hooks',
      '@store': './src/store',
      '@configs': './src/configs',
      '@context': './src/context',
      '@services': './src/services',
      '@types': './src/types',
      '@views': './src/views',
    },
    resolveExtensions: ['.tsx', '.ts', '.jsx', '.js', '.json'],
  },

  // TypeScript Configuration
  typescript: {
    ignoreBuildErrors: true,
  },

  // Environment Variables
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  },
};

export default withBundleAnalyzer(nextConfig);
