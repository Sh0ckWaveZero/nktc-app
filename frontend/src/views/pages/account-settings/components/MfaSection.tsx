import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import QRCode from 'react-qr-code';

import { AppTextField } from '@/@core/components/form';
import BackupCodesRecovery from '@/@core/components/backup-codes/backup-codes-recovery';
import OtpInput from '@/@core/components/otp-input/otp-input';
import type { AuthenticationMethodsState } from '../hooks/useAuthenticationMethods';

interface MfaSectionProps {
  isMfaEnabled: boolean;
  methods: AuthenticationMethodsState;
}

const MfaSection = ({ isMfaEnabled, methods }: MfaSectionProps) => {
  const {
    isBusy,
    securityPassword,
    setSecurityPassword,
    totpCode,
    totpError,
    totpEnrollment,
    handleTotpCodeChange,
    handleEnableMfa,
    handleVerifyEnrollment,
    handleDisableMfa,
    handleGenerateBackupCodes,
    backupCodes,
    isBackupCodesVisible,
    toggleBackupCodes,
    handleDownloadBackupCodes,
    handleCopyBackupCodes,
  } = methods;

  return (
    <Box component='section' aria-labelledby='mfa-heading'>
      <Stack direction='row' spacing={2} sx={{ alignItems: 'baseline', justifyContent: 'space-between' }}>
        <Typography id='mfa-heading' variant='h6' component='h2'>
          การยืนยันตัวตนหลายขั้นตอน (MFA)
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          {isMfaEnabled ? 'เปิดใช้งาน' : 'ยังไม่เปิดใช้งาน'}
        </Typography>
      </Stack>
      <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
        ใช้แอปยืนยันตัวตนที่รองรับ TOTP และเก็บรหัสสำรองไว้ในที่ปลอดภัย
      </Typography>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 3, alignItems: { sm: 'center' } }}>
        <AppTextField
          id='mfa-security-password'
          type='password'
          size='small'
          label='รหัสผ่านปัจจุบัน'
          value={securityPassword}
          onChange={(event) => setSecurityPassword(event.target.value)}
          autoComplete='current-password'
          sx={{ flex: 1, minWidth: { sm: 260 } }}
        />
        {isMfaEnabled ? (
          <>
            <Button
              id='mfa-generate-backup-codes'
              variant='outlined'
              onClick={handleGenerateBackupCodes}
              disabled={isBusy}
            >
              สร้างรหัสสำรองใหม่
            </Button>
            <Button id='mfa-disable' color='error' variant='outlined' onClick={handleDisableMfa} disabled={isBusy}>
              ปิด MFA
            </Button>
          </>
        ) : (
          <Button id='mfa-enable' variant='outlined' onClick={handleEnableMfa} disabled={isBusy}>
            ตั้งค่า MFA
          </Button>
        )}
      </Stack>

      {totpEnrollment ? (
        <Alert severity='info' sx={{ mt: 2, alignItems: 'stretch' }}>
          <Typography sx={{ fontWeight: 500 }}>สแกน QR Code ด้วยแอปยืนยันตัวตน แล้วกรอกรหัส 6 หลักที่แสดง</Typography>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={{ xs: 2, md: 3 }}
            sx={{ mt: 2, alignItems: { md: 'center' } }}
          >
            <Box
              sx={{
                alignSelf: { xs: 'flex-start', md: 'center' },
                bgcolor: 'common.white',
                p: { xs: 1.5, sm: 2 },
                lineHeight: 0,
              }}
            >
              <QRCode value={totpEnrollment.totpURI} size={180} aria-label='QR Code สำหรับตั้งค่า TOTP' />
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <OtpInput
                id='mfa-totp-code'
                value={totpCode}
                onChange={handleTotpCodeChange}
                helperText={totpError ? 'รหัสยืนยันไม่ถูกต้องหรือหมดอายุ' : undefined}
                error={totpError}
                disabled={isBusy}
                autoFocus
              />
              <Button
                id='mfa-verify-enrollment'
                variant='contained'
                onClick={() => void handleVerifyEnrollment()}
                disabled={isBusy || totpCode.length !== 6}
                sx={{ mt: 2, minHeight: 44 }}
              >
                ยืนยันการเปิด MFA
              </Button>
            </Box>
          </Stack>
        </Alert>
      ) : null}

      {backupCodes.length > 0 ? (
        <BackupCodesRecovery
          codes={backupCodes}
          isVisible={isBackupCodesVisible}
          isBusy={isBusy}
          onToggleVisibility={toggleBackupCodes}
          onDownload={handleDownloadBackupCodes}
          onCopy={handleCopyBackupCodes}
        />
      ) : null}
    </Box>
  );
};

export default MfaSection;
