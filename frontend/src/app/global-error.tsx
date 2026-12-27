'use client';

// ** Component Imports
import StatusPage from '@/components/StatusPage';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang='th'>
      <body>
        <StatusPage
          code='500'
          title='ระบบขัดข้อง'
          description='ลองใหม่อีกครั้ง หากยังพบปัญหาให้แจ้งผู้ดูแลระบบ'
          action={{ label: 'ลองใหม่อีกครั้ง', onClick: reset }}
        />
      </body>
    </html>
  );
}
