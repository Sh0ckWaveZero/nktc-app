'use client';

// ** MUI Imports
import Divider from '@mui/material/Divider';
import { styled, useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import MuiListSubheader, { ListSubheaderProps } from '@mui/material/ListSubheader';

// ** Types
import { NavSectionTitle } from '@/@core/layouts/types';
import { Settings } from '@/@core/context/settingsContext';

// ** Custom Components Imports
import Translations from '@/layouts/components/Translations';
import CanViewNavSectionTitle from '@/layouts/components/acl/CanViewNavSectionTitle';

// ** Styles
import { getSectionTitleColors } from './nav-styles';

interface Props {
  navHover: boolean;
  navVisible?: boolean;
  settings: Settings;
  item: NavSectionTitle;
  collapsedNavWidth: number;
  navigationBorderWidth: number;
}

// ** Styled Components
const ListSubheader = styled((props: ListSubheaderProps) => <MuiListSubheader component='li' {...props} />)(
  ({ theme }) => ({
    lineHeight: 'normal',
    display: 'flex',
    position: 'static',
    marginTop: theme.spacing(4),
    marginBottom: theme.spacing(1),
    backgroundColor: 'transparent',
  }),
);

const VerticalNavSectionTitle = (props: Props) => {
  // ** Props
  const { item, settings, collapsedNavWidth, navigationBorderWidth } = props;

  // ** Hook
  const theme = useTheme();

  // ** Vars
  const { skin, navCollapsed } = settings;

  const isRail = navCollapsed && !props.navVisible;

  return (
    <CanViewNavSectionTitle navTitle={item}>
      <ListSubheader
        className='nav-section-title'
        sx={{
          ...getSectionTitleColors(theme, skin),
          ...(isRail
            ? {
                py: 1.25,
                pr: (collapsedNavWidth - navigationBorderWidth - 24) / 8 - 1,
                pl: (collapsedNavWidth - navigationBorderWidth - 24) / 8 + 0.25,
              }
            : { px: 4, py: 1 }),
        }}
      >
        {isRail ? (
          <Divider sx={{ m: 0, width: 22 }} />
        ) : (
          <Typography variant='caption' noWrap sx={{ color: 'inherit', fontWeight: 'fontWeightMedium' }}>
            <Translations text={item.sectionTitle} />
          </Typography>
        )}
      </ListSubheader>
    </CanViewNavSectionTitle>
  );
};

export default VerticalNavSectionTitle;
