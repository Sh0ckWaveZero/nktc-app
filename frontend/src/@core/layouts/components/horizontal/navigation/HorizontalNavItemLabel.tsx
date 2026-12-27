// ** MUI Imports
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ListItemIcon from '@mui/material/ListItemIcon';

// ** Theme Config Import
import themeConfig from '@/configs/themeConfig';

// ** Types
import type { NavGroup, NavLink } from '@/@core/layouts/types';

// ** Custom Components Imports
import UserIcon from '@/layouts/components/UserIcon';
import Translations from '@/layouts/components/Translations';

interface HorizontalNavItemLabelProps {
  item: NavGroup | NavLink;
  hasParent?: boolean;
}

const { navSubItemIcon, menuTextTruncate } = themeConfig;

const HorizontalNavItemLabel = ({ item, hasParent }: HorizontalNavItemLabelProps) => {
  const icon = item.icon || navSubItemIcon;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        ...(menuTextTruncate && { overflow: 'hidden' }),
      }}
    >
      <ListItemIcon sx={{ color: 'text.primary', mr: hasParent ? 3 : 2 }}>
        <UserIcon
          icon={icon}
          componentType='horizontal-menu'
          iconProps={{
            sx: { fontSize: icon === navSubItemIcon ? '0.875rem' : '1.375rem' },
          }}
        />
      </ListItemIcon>
      <Typography noWrap={menuTextTruncate}>
        <Translations text={item.title} />
      </Typography>
    </Box>
  );
};

export default HorizontalNavItemLabel;
