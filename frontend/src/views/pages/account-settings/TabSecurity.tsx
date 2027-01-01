'use client';

import { Card, CardContent, Stack } from '@mui/material';
import AuthenticationMethods from './AuthenticationMethods';
import PasskeySection from './components/PasskeySection';
import PasswordChangeForm from './components/password-change-form';
import SecurityOverview from './components/security-overview';
import { useAuthenticationMethods } from './hooks/useAuthenticationMethods';

const TabSecurity = () => {
  const methods = useAuthenticationMethods();
  return (
    <Stack
      spacing={3.5}
      sx={[
        {
          '& .MuiIconButton-root svg': { width: 17, height: 17 },
          '& .MuiCardContent-root:last-child': { pb: 5 },
          '& > .MuiCard-root': {
            border: 1,
            borderColor: 'var(--settings-divider)',
            boxShadow: 'none',
            borderRadius: 'var(--settings-surface-radius)',
          },
          '& h2:has(> svg)': { display: 'flex', alignItems: 'center', gap: 3, fontWeight: 600, fontSize: '1rem' },
          '& h2 > svg': {
            p: 1.5,
            width: 34,
            height: 34,
            bgcolor: 'var(--settings-accent)',
            color: 'primary.main',
            borderRadius: 1,
          },
        },
      ]}
    >
      <SecurityOverview methods={methods}>
        <PasswordChangeForm />
        <AuthenticationMethods methods={methods} />
      </SecurityOverview>
      {methods.session && (
        <Card>
          <CardContent>
            <PasskeySection methods={methods} />
          </CardContent>
        </Card>
      )}
    </Stack>
  );
};

export default TabSecurity;
