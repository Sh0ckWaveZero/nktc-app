'use client';

// ** Component Imports
import StatusPage from '@/components/StatusPage';

const ServerErrorPage = () => {
  return (
    <StatusPage
      code='500'
      title='เซิร์ฟเวอร์ขัดข้อง'
      description='ลองเปิดหน้านี้ใหม่อีกครั้งในอีกสักครู่'
      action={{ label: 'กลับสู่หน้าหลัก', href: '/home' }}
    />
  );
};

export default ServerErrorPage;
