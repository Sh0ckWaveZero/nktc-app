'use client';

// ** Component Imports
import StatusPage from '@/components/StatusPage';

export default function NotFound() {
  return (
    <StatusPage
      code='404'
      title='ไม่พบหน้าที่ต้องการ'
      description='ลิงก์อาจผิดหรือหน้านี้ถูกย้ายแล้ว'
      action={{ label: 'กลับสู่หน้าหลัก', href: '/home' }}
    />
  );
}
