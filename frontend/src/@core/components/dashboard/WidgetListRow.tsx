import Box from '@mui/material/Box';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';
import type { ReactNode } from 'react';

interface WidgetListRowProps {
  id?: string;
  leading?: ReactNode;
  primary: ReactNode;
  secondary?: ReactNode;
  badge?: ReactNode;
  trailing?: ReactNode;
  href?: string;
  /** เปิดรายละเอียดของแถวในหน้าเดิม */
  onClick?: () => void;
}

const ROW_SX = {
  display: 'flex',
  alignItems: 'center',
  gap: 3,
  px: { xs: 4, sm: 5 },
  py: 2.5,
  '&:not(:last-child)': {
    borderBottom: '1px solid',
    borderColor: 'divider',
  },
} as const;

const WidgetListRow = ({ id, leading, primary, secondary, badge, trailing, href, onClick }: WidgetListRowProps) => {
  const content = (
    <>
      {leading}
      <Stack sx={{ flex: '1 1 0', minWidth: 0, gap: 0.25 }}>
        <Typography component='span' variant='body1' noWrap sx={{ fontWeight: 500 }}>
          {primary}
        </Typography>
        {secondary && (
          <Typography component='span' variant='caption' noWrap>
            {secondary}
          </Typography>
        )}
      </Stack>
      {badge}
      {trailing && <Box sx={{ flexShrink: 0, textAlign: 'right' }}>{trailing}</Box>}
    </>
  );

  if (href) {
    return (
      <ListItem disablePadding>
        <ListItemButton id={id} component={NextLink} href={href} sx={ROW_SX}>
          {content}
        </ListItemButton>
      </ListItem>
    );
  }

  if (onClick) {
    return (
      <ListItem disablePadding>
        <ListItemButton id={id} aria-haspopup='dialog' onClick={onClick} sx={ROW_SX}>
          {content}
        </ListItemButton>
      </ListItem>
    );
  }

  return (
    <ListItem disableGutters id={id} sx={ROW_SX}>
      {content}
    </ListItem>
  );
};

export default WidgetListRow;
