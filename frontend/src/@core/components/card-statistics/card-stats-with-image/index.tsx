// ** MUI Imports
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import { styled } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';

// ** Custom Components Imports
import StatusBadge from '@/@core/components/dashboard/StatusBadge';

// ** Types Imports
import { CardStatsCharacterProps } from '@/@core/components/card-statistics/types';

interface Props {
  data: CardStatsCharacterProps;
}

// ** Styled component for the image
const Img = styled('img')({
  right: 7,
  bottom: 0,
  height: 177,
  position: 'absolute',
});

const CardStatsCharacter = ({ data }: Props) => {
  // ** Vars
  const { title, chipColor = 'primary', chipText, src, stats, trend = 'positive', trendNumber } = data;

  return (
    <Card sx={{ overflow: 'visible', position: 'relative' }}>
      <CardContent>
        <Typography sx={{ mb: 6.5, fontWeight: 600 }}>{title}</Typography>
        <Box
          sx={{
            mb: 1.5,
            rowGap: 1,
            width: '55%',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-start',
          }}
        >
          <Typography variant='h5' sx={{ mr: 1.5 }}>
            {stats}
          </Typography>
          <Typography
            component='sup'
            variant='caption'
            sx={{ color: trend === 'negative' ? 'error.main' : 'success.main' }}
          >
            {trendNumber}
          </Typography>
        </Box>
        <StatusBadge compact label={chipText} tone={chipColor} />
        <Img src={src} alt={title} />
      </CardContent>
    </Card>
  );
};

export default CardStatsCharacter;
