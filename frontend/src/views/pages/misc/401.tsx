'use client';

// ** Component Imports
import StatusPage from '@/components/StatusPage';

const UnauthorizedPage = () => {
  return (
    <StatusPage
      code='401'
      title='ไม่ได้รับอนุญาต! 🔐'
      description='คุณไม่ได้รับอนุญาตให้เข้าถึงหน้านี้'
      action={{ label: 'กลับสู่หน้าหลัก', href: '/home' }}
    />
  );
};

export default UnauthorizedPage;
