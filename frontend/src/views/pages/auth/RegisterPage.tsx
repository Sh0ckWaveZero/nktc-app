'use client';

// ** React Imports
import { useState, ReactNode, MouseEvent } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import InputLabel from '@mui/material/InputLabel';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import CardContent from '@mui/material/CardContent';
import FormControl from '@mui/material/FormControl';
import OutlinedInput from '@mui/material/OutlinedInput';
import { styled } from '@mui/material/styles';
import MuiCard, { CardProps } from '@mui/material/Card';
import InputAdornment from '@mui/material/InputAdornment';
import themeConfig from '@/configs/themeConfig';
import { useSystemSettings } from '@/hooks/queries';
import BlankLayout from '@/@core/layouts/BlankLayout';
import CollegeLogo from '@/@core/components/college-logo';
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
          <form noValidate autoComplete='off' onSubmit={(e) => e.preventDefault()}>
            <TextField autoFocus fullWidth id='username' label='ชื่อผู้ใช้' sx={{ marginBottom: 4 }} />
            <TextField fullWidth id='auth-register-email' type='email' label='อีเมล' sx={{ marginBottom: 4 }} />
            <FormControl fullWidth>
              <InputLabel htmlFor='auth-register-password'>รหัสผ่าน</InputLabel>
              <OutlinedInput
                label='รหัสผ่าน'
                value={values.password}
                id='auth-register-password'
                onChange={handleChange('password')}
                type={values.showPassword ? 'text' : 'password'}
                endAdornment={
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
                }
              />
            </FormControl>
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
