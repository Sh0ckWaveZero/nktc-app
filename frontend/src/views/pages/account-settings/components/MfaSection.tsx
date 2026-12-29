import { useState } from 'react';
import { Smartphone, ChevronDown } from 'lucide-react';
import ButtonBase from '@mui/material/ButtonBase';
import { Shield } from 'lucide-react';
import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import QRCode from 'react-qr-code';

import SettingsTextField from './settings-text-field';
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

  const [isExpanded, setExpanded] = useState(false);
  return (
    <Box component='section' aria-labelledby='mfa-heading'>
      <Typography id='mfa-heading' variant='h6' component='h2'>
        <Shield />
        การยืนยันสองขั้นตอน (MFA)
      </Typography>
      <ButtonBase
        aria-expanded={isExpanded}
        aria-controls='mfa-controls'
        onClick={() => setExpanded(!isExpanded)}
        sx={{
          width: '100%',
          bgcolor: 'action.hover',
          borderRadius: 1,
          mt: 4,
          p: 3,
          gap: 2,
          textAlign: 'left',
          '& > svg:first-of-type': { display: { xs: 'none', sm: 'block' } },
        }}
      >
        <Smartphone size={19} />
        <Box component='span' sx={{ flex: 1, minWidth: 0 }}>
          <Typography component='span' variant='body2' sx={{ display: 'block', fontWeight: 500 }}>
            ใช้รหัสจากแอปยืนยันตัวตน
          </Typography>
          <Typography component='span' variant='caption' color='text.secondary'>
            กรอกรหัส 6 หลักหลังจากใส่รหัสผ่าน
          </Typography>
        </Box>
        <StatusBadge
          compact
          tone={isMfaEnabled ? 'success' : 'neutral'}
          label={isMfaEnabled ? 'เปิดใช้งาน' : 'ยังไม่เปิดใช้งาน'}
        />
        <ChevronDown size={16} style={{ transform: isExpanded ? 'rotate(180deg)' : undefined }} />
      </ButtonBase>
      <Box id='mfa-controls' hidden={!isExpanded}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 3, alignItems: { sm: 'flex-end' } }}>
          <SettingsTextField
            id='mfa-security-password'
            type='password'
            size='small'
            label='รหัสผ่านปัจจุบัน'
            value={securityPassword}
            onChange={(event) => setSecurityPassword(event.target.value)}
            autoComplete='current-password'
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
    </Box>
  );
};

export default MfaSection;
