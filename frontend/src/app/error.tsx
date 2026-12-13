'use client';

export const dynamic = 'force-dynamic';

import { useEffect } from 'react';

// ** Component Imports
import StatusPage from '@/components/StatusPage';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    const errorName = error?.name?.trim() || 'Error';
    const errorMessage = error?.message?.trim() || 'Unknown error';
    const digestSuffix = error?.digest ? ` (digest: ${error.digest})` : '';

    // Avoid passing the raw error object here because Next.js dev overlay can
    // throw while formatting certain boundary errors under Turbopack.
    console.error(`[App Error] ${errorName}: ${errorMessage}${digestSuffix}`);
  }, [error]);

  return (
    <StatusPage
      code='500'
      title='เกิดข้อผิดพลาด! 🤯'
      description='ขออภัย เกิดข้อผิดพลาดในระบบ กรุณาลองใหม่อีกครั้ง'
      action={{ label: 'ลองใหม่อีกครั้ง', onClick: reset }}
    />
  );
}
