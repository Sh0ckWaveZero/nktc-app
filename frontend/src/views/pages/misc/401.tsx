'use client';

// ** Component Imports
import StatusPage from '@/components/StatusPage';

const UnauthorizedPage = () => {
  return (
    <StatusPage
      code='401'
      title='ไม่มีสิทธิ์เข้าถึงหน้านี้'
      description='หากต้องใช้งานหน้านี้ ให้ติดต่อผู้ดูแลระบบ'
      action={{ label: 'กลับสู่หน้าหลัก', href: '/home' }}
    />
  );
};

export default UnauthorizedPage;
