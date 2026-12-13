'use client';

// ** Component Imports
import StatusPage from '@/components/StatusPage';

export default function NotFound() {
  return (
    <StatusPage
      code='404'
      title='ไม่พบหน้าที่ต้องการ ⚠️'
      description='ขออภัย เราไม่พบหน้าที่คุณกำลังมองหา'
      action={{ label: 'กลับสู่หน้าหลัก', href: '/home' }}
    />
  );
}
