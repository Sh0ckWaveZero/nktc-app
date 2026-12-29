import { useCallback, useState } from 'react';

import { useMay } from '@/hooks/useMay';

import TeacherLoginDialog, { type LoginTeacher } from './teacher-login-dialog';

export type OpenTeacherLogins = (teacher: LoginTeacher) => void;

/** หน้าต่างประวัติการใช้งาน `openLogins` ไม่มีค่าเมื่อบทบาทนี้ดูประวัติของคนอื่นไม่ได้ */
export const useTeacherLoginDialog = () => {
  const mayRead = useMay('history.read');
  const [teacher, setTeacher] = useState<LoginTeacher>();
  const [isOpen, setIsOpen] = useState(false);

  const openLogins = useCallback<OpenTeacherLogins>((next) => {
    setTeacher(next);
    setIsOpen(true);
  }, []);

  return {
    openLogins: mayRead ? openLogins : undefined,
    // The teacher stays set while the dialog fades out
    loginDialog: teacher && <TeacherLoginDialog teacher={teacher} open={isOpen} onClose={() => setIsOpen(false)} />,
  };
};
