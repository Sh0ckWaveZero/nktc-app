import { Box, Stack, Typography } from '@mui/material';
import { Fragment, type ReactNode } from 'react';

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
      direction={{ xs: 'column', md: 'row' }}
      useFlexGap
      sx={{ gap: { xs: 3, md: 4 }, alignItems: { xs: 'stretch', md: 'flex-end' }, justifyContent: 'space-between' }}
    >
      <Box sx={{ flex: '1 1 auto', minWidth: 0 }}>
        <Typography id={id && `${id}-title`} component='h1' variant='h1'>
          {title}
        </Typography>
        {visibleDescriptions.length > 0 && (
          <Typography
            component='p'
            variant='body2'
            color='text.secondary'
            sx={{
              mt: 1,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              rowGap: 0.75,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {visibleDescriptions.map((part, index) => (
              <Fragment key={part}>
                {index > 0 && ' '}
                <Box
                  component='span'
                  sx={
                    index > 0
                      ? {
                          pl: 2.5,
                          ml: 2.5,
                          borderLeft: 1,
                          borderColor: 'divider',
                          lineHeight: 1.3,
                        }
                      : { lineHeight: 1.3 }
                  }
                >
                  {part}
                </Box>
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
            flexShrink: 0,
            flexWrap: { xs: 'wrap', sm: 'nowrap' },
            gap: 1.5,
            width: { xs: '100%', md: 'auto' },
            justifyContent: { xs: 'stretch', sm: 'flex-start', md: 'flex-end' },
            '& > .MuiButton-root': {
              whiteSpace: 'nowrap',
              flex: { xs: '1 1 auto', sm: '0 0 auto' },
            },
          }}
        >
          {actions}
        </Stack>
      )}
    </Stack>
  );
};

export default DashboardHeader;
