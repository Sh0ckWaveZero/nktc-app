'use client';

// ** Component Imports
import StatusPage from '@/components/StatusPage';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang='th'>
      <body>
        <StatusPage
          code='Error'
          title='เกิดข้อผิดพลาด! 🤯'
          description='ขออภัย เกิดข้อผิดพลาดในระบบ'
          action={{ label: 'ลองใหม่อีกครั้ง', onClick: reset }}
        />
      </body>
    </html>
  );
}
