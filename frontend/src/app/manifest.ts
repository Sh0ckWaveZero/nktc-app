import type { MetadataRoute } from 'next/types';

/** เปิดเว็บจากหน้าจอโฮมเพื่อใช้งาน Web Push บน iOS */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'NKTC',
    short_name: 'NKTC',
    start_url: '/',
    display: 'standalone',
    icons: [{ src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
}
