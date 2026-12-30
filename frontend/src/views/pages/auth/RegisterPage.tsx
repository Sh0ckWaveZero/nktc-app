'use client';

// ** React Imports
import { useState, ReactNode, MouseEvent } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import CardContent from '@mui/material/CardContent';
import InputAdornment from '@mui/material/InputAdornment';
import { styled } from '@mui/material/styles';
import MuiCard, { CardProps } from '@mui/material/Card';
import themeConfig from '@/configs/themeConfig';
import { useSystemSettings } from '@/hooks/queries';
import BlankLayout from '@/@core/layouts/BlankLayout';
import CollegeLogo from '@/@core/components/college-logo';
import { AppTextField } from '@/@core/components/form';
import { EyeOutline, EyeOffOutline } from '@/@core/components/icon/lucide';

interface State {
  password: string;
  showPassword: boolean;
}

// ** Styled Components
const Card = styled(MuiCard)<CardProps>(({ theme }) => ({
  [theme.breakpoints.up('sm')]: { width: '28rem' },
}));

const LinkStyled = styled(Typography)(({ theme }) => ({
  fontSize: '0.875rem',
  textDecoration: 'none',
  color: theme.palette.primary.main,
  cursor: 'pointer',
  '&:hover': {
    textDecoration: 'underline',
  },
}));

const RegisterPage = () => {
  // ** States
  const [values, setValues] = useState<State>({
    password: '',
    showPassword: false,
  });

  // ** Hook
  const { settings } = useSystemSettings();

  const handleChange = (prop: keyof State) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setValues({ ...values, [prop]: event.target.value });
  };

  const handleClickShowPassword = () => {
    setValues({ ...values, showPassword: !values.showPassword });
  };

  const handleMouseDownPassword = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  return (
    <Box className='content-center'>
      <Card sx={{ zIndex: 1 }}>
        <CardContent sx={{ p: { xs: 3, sm: 5, md: 6 } }}>
          <Box sx={{ mb: { xs: 4, sm: 5 }, display: 'flex', gap: 2, alignItems: 'center', justifyContent: 'center' }}>
            <CollegeLogo />
            <Typography
              variant='h6'
              sx={{
                lineHeight: 1,
                fontWeight: 600,
                fontSize: '1.5rem !important',
              }}
            >
              {settings?.collegeAcronym || themeConfig.templateName}
            </Typography>
          </Box>
          <Typography variant='h5' component='h1' sx={{ mb: 3 }}>
            สมัครสมาชิก
          </Typography>
          <form noValidate onSubmit={(e) => e.preventDefault()}>
            <AppTextField
              autoFocus
              required
              id='username'
              name='username'
              label='ชื่อผู้ใช้'
              autoComplete='username'
              slotProps={{
                htmlInput: {
                  autoCapitalize: 'none',
                  autoCorrect: 'off',
                  enterKeyHint: 'next',
                  spellCheck: false,
                },
              }}
              sx={{ marginBottom: 4 }}
            />
            <AppTextField
              required
              id='auth-register-email'
              name='email'
              type='email'
              label='อีเมล'
              autoComplete='email'
              slotProps={{
                htmlInput: {
                  enterKeyHint: 'next',
                  spellCheck: false,
                },
              }}
              sx={{ marginBottom: 4 }}
            />
            <AppTextField
              required
              id='auth-register-password'
              name='password'
              label='รหัสผ่าน'
              autoComplete='new-password'
              value={values.password}
              onChange={handleChange('password')}
              type={values.showPassword ? 'text' : 'password'}
              slotProps={{
                htmlInput: {
                  enterKeyHint: 'done',
                  spellCheck: false,
                },
                input: {
                  endAdornment: (
                    <InputAdornment position='end'>
                      <IconButton
                        edge='end'
                        onClick={handleClickShowPassword}
                        onMouseDown={handleMouseDownPassword}
                        id='auth-register-password-toggle'
                        aria-label={values.showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                      >
                        {values.showPassword ? <EyeOutline fontSize='small' /> : <EyeOffOutline fontSize='small' />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <Button
              id='auth-register-submit'
              fullWidth
              size='large'
              type='submit'
              variant='contained'
              sx={{ minHeight: { xs: 44, sm: 40 }, mb: 3, mt: 3 }}
            >
              สมัครสมาชิก
            </Button>
            <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
              <Typography variant='body2' sx={{ marginRight: 2 }}>
                มีบัญชีอยู่แล้ว?
              </Typography>
              <Link href='/login'>
                <LinkStyled>เข้าสู่ระบบ</LinkStyled>
              </Link>
            </Box>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
};

RegisterPage.getLayout = (page: ReactNode) => <BlankLayout>{page}</BlankLayout>;

export default RegisterPage;
