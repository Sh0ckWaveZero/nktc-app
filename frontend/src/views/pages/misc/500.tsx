'use client';

// ** Component Imports
import StatusPage from '@/components/StatusPage';

const ServerErrorPage = () => {
  return (
    <StatusPage
      code='500'
      title='เกิดข้อผิดพลาดในเซิร์ฟเวอร์! 🤯'
      description='ขออภัย เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์'
      action={{ label: 'กลับสู่หน้าหลัก', href: '/home' }}
    />
  );
};

export default ServerErrorPage;
