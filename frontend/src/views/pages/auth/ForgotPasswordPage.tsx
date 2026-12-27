'use client';

import { SyntheticEvent } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import MuiLink from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import CollegeLogo from '@/@core/components/college-logo';
import themeConfig from '@/configs/themeConfig';
import { useSystemSettings } from '@/hooks/queries';

const ForgotPasswordPage = () => {
  const { settings } = useSystemSettings();

  const handleSubmit = (e: SyntheticEvent) => {
    e.preventDefault();
  };

  return (
    <Box className='content-center'>
      <Card sx={{ width: { sm: '28rem' } }}>
        <CardContent sx={{ padding: (theme) => `${theme.spacing(12, 9, 7)} !important` }}>
          <Typography
            variant='h6'
            component='p'
            sx={{
              mb: 8,
              display: 'flex',
              gap: 2,
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              fontWeight: 600,
            }}
          >
            <CollegeLogo />
            {settings?.collegeAcronym || themeConfig.templateName}
          </Typography>
          <Typography variant='h5' component='h1' sx={{ mb: 6 }}>
            ลืมรหัสผ่าน
          </Typography>
          <form id='forgot-password-form' noValidate autoComplete='off' onSubmit={handleSubmit}>
            <TextField id='forgot-password-email' autoFocus fullWidth type='email' label='อีเมล' sx={{ mb: 4 }} />
            <Button id='forgot-password-submit' fullWidth size='large' type='submit' variant='contained' sx={{ mb: 6 }}>
              ส่งลิงก์ตั้งรหัสผ่านใหม่
            </Button>
            <Box sx={{ textAlign: 'center' }}>
              <MuiLink id='forgot-password-back-to-login' component={Link} href='/login' variant='body2'>
                กลับไปหน้าเข้าสู่ระบบ
              </MuiLink>
            </Box>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ForgotPasswordPage;
