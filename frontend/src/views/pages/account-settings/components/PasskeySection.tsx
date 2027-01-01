import { Fingerprint } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { usePasskeyRpCheck } from '@/hooks/usePasskeyRpCheck';
import SettingsTextField from './settings-text-field';
import type { AuthenticationMethodsState } from '../hooks/useAuthenticationMethods';
import PasskeyList from './PasskeyList';

const emptySubscribe = () => () => {};
const getPasskeySupport = (): boolean => window.isSecureContext && 'PublicKeyCredential' in window;

const PasskeySection = ({ methods }: { methods: AuthenticationMethodsState }) => {
  const isPasskeySupported = useSyncExternalStore(emptySubscribe, getPasskeySupport, () => false);
  const { rpId, isRpMismatch } = usePasskeyRpCheck(isPasskeySupported);
  const {
    isBusy,
    passkeyName,
    setPasskeyName,
    passkeys,
    pendingDeleteId,
    setPendingDeleteId,
    handleAddPasskey,
    handleDeletePasskey,
  } = methods;

  return (
    <Box component='section' aria-labelledby='passkey-heading'>
      <Stack direction='row' spacing={2} sx={{ alignItems: 'baseline', justifyContent: 'space-between' }}>
        <Typography id='passkey-heading' variant='h6' component='h2'>
          <Fingerprint />
          Passkey
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          {passkeys.length ? `${passkeys.length} รายการ` : 'ยังไม่ได้ตั้งค่า'}
        </Typography>
      </Stack>
      <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
        เข้าสู่ระบบด้วยลายนิ้วมือ ใบหน้า PIN หรือกุญแจความปลอดภัย โดยไม่ต้องกรอกรหัสผ่าน
      </Typography>

      {!isPasskeySupported ? (
        <Alert severity='warning' sx={{ mt: 3 }}>
          อุปกรณ์หรือหน้าเว็บนี้ไม่รองรับ Passkey กรุณาใช้ HTTPS หรือ localhost
        </Alert>
      ) : isRpMismatch ? (
        <Alert severity='warning' sx={{ mt: 3 }}>
          Passkey ตั้งค่าไว้สำหรับโดเมน {rpId} จึงไม่สามารถลงทะเบียนหรือใช้งานผ่านโดเมนนี้ได้
        </Alert>
      ) : (
        <>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 3, alignItems: { sm: 'flex-end' } }}>
            <SettingsTextField
              id='passkey-name'
              size='small'
              label='ชื่ออุปกรณ์ (ไม่บังคับ)'
              placeholder='เช่น MacBook ส่วนตัว'
              value={passkeyName}
              onChange={(event) => setPasskeyName(event.target.value)}
              slotProps={{ htmlInput: { maxLength: 64 } }}
            />
            <Button
              id='passkey-add'
              variant='outlined'
              onClick={handleAddPasskey}
              disabled={isBusy}
              sx={{ minHeight: 40, whiteSpace: 'nowrap' }}
            >
              เพิ่ม Passkey
            </Button>
          </Stack>

          {passkeys.length ? (
            <PasskeyList
              passkeys={passkeys}
              pendingDeleteId={pendingDeleteId}
              isBusy={isBusy}
              onPendingDeleteChange={setPendingDeleteId}
              onDelete={handleDeletePasskey}
            />
          ) : (
            <Typography variant='body2' color='text.secondary' sx={{ mt: 2 }}>
              ยังไม่มี Passkey ในบัญชีนี้
            </Typography>
          )}
        </>
      )}
    </Box>
  );
};

export default PasskeySection;
