import { Box, Stack, Typography } from '@mui/material';
import { Fragment } from 'react';
import type { ReactNode } from 'react';

interface DashboardHeaderProps {
  id?: string;
  title: string;
  description?: (string | false | null | undefined)[];
  actions?: ReactNode;
}

const DashboardHeader = ({ id, title, description = [], actions }: DashboardHeaderProps) => {
  const visibleDescriptions = description.filter((part): part is string => Boolean(part));

  return (
    <Stack
      component='header'
      direction={{ xs: 'column', sm: 'row' }}
      useFlexGap
      sx={{ gap: { xs: 3, md: 4 }, alignItems: { xs: 'stretch', sm: 'flex-end' }, justifyContent: 'space-between' }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography id={id && `${id}-title`} component='h1' variant='h1'>
          {title}
        </Typography>
        {visibleDescriptions.length > 0 && (
          <Typography component='p' variant='body2' sx={{ mt: 1, fontVariantNumeric: 'tabular-nums' }}>
            {visibleDescriptions.map((part, index) => (
              <Fragment key={part}>
                {index > 0 && (
                  <Box component='span' aria-hidden sx={{ mx: 1 }}>
                    ·
                  </Box>
                )}
                {part}
              </Fragment>
            ))}
          </Typography>
        )}
      </Box>
      {actions && (
        <Stack
          direction='row'
          useFlexGap
          sx={{
            flexWrap: 'wrap',
            gap: 1.5,
            width: { xs: '100%', sm: 'auto' },
            '& > .MuiButton-root': { flex: { xs: '1 1 auto', sm: '0 0 auto' } },
          }}
        >
          {actions}
        </Stack>
      )}
    </Stack>
  );
};

export default DashboardHeader;
