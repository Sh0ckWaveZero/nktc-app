// ** MUI Imports
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import { styled } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';
import MuiAvatar, { AvatarProps } from '@mui/material/Avatar';
import { CardStatsHorizontalProps } from '@/@core/components/card-statistics/types';
import { ChevronUp, ChevronDown } from '@/@core/components/icon/lucide';
import { FONT_WEIGHTS } from '@/@core/theme/tokens';

const Avatar = styled(MuiAvatar)<AvatarProps>(({ theme }) => ({
  width: 44,
  height: 44,
  boxShadow: theme.shadows[3],
  marginRight: theme.spacing(2.75),
  backgroundColor: theme.palette.background.paper,
  '& svg': {
    fontSize: '1.75rem',
  },
}));

const CardStatsHorizontal = (props: CardStatsHorizontalProps) => {
  // ** Props
  const { title, color = 'primary', icon, stats, trend = 'positive', trendNumber } = props;

  const TrendIcon = trend === 'positive' ? ChevronUp : ChevronDown;

  return (
    <Card
      sx={{
        backgroundColor: 'transparent !important',
        boxShadow: (theme) => `${theme.shadows[0]} !important`,
        border: (theme) => `1px solid ${theme.palette.divider}`,
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Avatar variant='rounded' sx={{ color: `${color}.main` }}>
            {icon}
          </Avatar>
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <Typography variant='caption'>{title}</Typography>
            <Box
              sx={{
                mt: 0.5,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
              }}
            >
              <Typography variant='h6' sx={{ mr: 1, fontWeight: FONT_WEIGHTS.semibold, lineHeight: 1.05 }}>
                {stats}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <TrendIcon
                  sx={{
                    color: trend === 'positive' ? 'success.main' : 'error.main',
                  }}
                />
                <Typography
                  variant='caption'
                  sx={{
                    fontWeight: FONT_WEIGHTS.semibold,
                    color: trend === 'positive' ? 'success.main' : 'error.main',
                  }}
                >
                  {trendNumber}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default CardStatsHorizontal;
