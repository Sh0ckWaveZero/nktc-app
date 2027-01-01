import type { ReactNode } from 'react';
import { styled } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

const CustomizerSpacing = styled('div')(({ theme }) => ({
  padding: theme.spacing(5, 6),
}));

interface CustomizerSectionProps {
  title: string;
  children: ReactNode;
}

const CustomizerSection = ({ title, children }: CustomizerSectionProps) => (
  <CustomizerSpacing className='customizer-body'>
    <Typography component='p' variant='caption' sx={{ mb: 4, color: 'text.disabled', textTransform: 'uppercase' }}>
      {title}
    </Typography>
    {children}
  </CustomizerSpacing>
);

export default CustomizerSection;
