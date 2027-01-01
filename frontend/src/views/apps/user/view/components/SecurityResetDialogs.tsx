import ConfirmResetDialog from '@/views/apps/user/view/ConfirmResetDialog';

interface SecurityResetDialogsProps {
  idPrefix: 'user' | 'teacher' | 'student';
  /** คำเรียกเจ้าของบัญชีในข้อความเตือน */
  subject: 'ผู้ใช้' | 'นักเรียน';
  openType?: 'mfa' | 'passkey';
  mfaTitle: string;
  passkeyTitle: string;
  isResettingMfa: boolean;
  isResettingPasskey: boolean;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

const SecurityResetDialogs = ({
  idPrefix,
  subject,
  openType,
  mfaTitle,
  passkeyTitle,
  isResettingMfa,
  isResettingPasskey,
  onConfirm,
  onClose,
}: SecurityResetDialogsProps) => {
  const warning = `${subject}จะถูกออกจากระบบทันทีและต้องเข้าสู่ระบบใหม่`;

  return (
    <>
      <ConfirmResetDialog
        dialogId={`${idPrefix}-reset-mfa`}
        open={openType === 'mfa'}
        title={mfaTitle}
        description={`การรีเซ็ตจะลบรหัส TOTP และรหัสสำรองทั้งหมดของ${subject}รายนี้ ${subject}จะต้องตั้งค่า MFA ใหม่อีกครั้ง`}
        warning={warning}
        confirmText='ยืนยันรีเซ็ต MFA'
        loading={isResettingMfa}
        onConfirm={onConfirm}
        onClose={onClose}
      />
      <ConfirmResetDialog
        dialogId={`${idPrefix}-reset-passkey`}
        open={openType === 'passkey'}
        title={passkeyTitle}
        description={`การรีเซ็ตจะลบ passkey ทั้งหมดของ${subject}รายนี้ ${subject}จะต้องลงทะเบียน passkey ใหม่อีกครั้ง`}
        warning={warning}
        confirmText='ยืนยันรีเซ็ต Passkey'
        loading={isResettingPasskey}
        onConfirm={onConfirm}
        onClose={onClose}
      />
    </>
  );
};

export default SecurityResetDialogs;
