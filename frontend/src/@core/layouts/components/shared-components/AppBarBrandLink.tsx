'use client';

// ** Next Import
import Link from 'next/link';

// ** MUI Imports
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';

// ** Configs & Hooks
import CollegeLogo from '@/@core/components/college-logo';
import themeConfig from '@/configs/themeConfig';
import { useSystemSettings } from '@/hooks/queries';

const StyledLink = styled('a')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  textDecoration: 'none',
  marginRight: theme.spacing(8),
}));

const AppBarBrandLink = () => {
  // ** Hooks
  const { settings: systemSettings } = useSystemSettings();

  return (
    <Link href='/' passHref>
      <StyledLink>
        <CollegeLogo />
        <Typography
          variant='h6'
          sx={{
            ml: 3,
            fontWeight: 600,
            lineHeight: 'normal',
            textTransform: 'uppercase',
          }}
        >
          {systemSettings?.collegeAcronym ? `${systemSettings.collegeAcronym}-SYSTEM` : themeConfig.templateName}
        </Typography>
      </StyledLink>
    </Link>
  );
};

export default AppBarBrandLink;
