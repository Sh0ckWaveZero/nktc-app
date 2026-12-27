'use client';

// ** MUI Imports
import Divider from '@mui/material/Divider';
import { styled, useTheme } from '@mui/material/styles';
import Typography, { TypographyProps } from '@mui/material/Typography';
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
    lineHeight: 1,
    display: 'flex',
    position: 'static',
    marginTop: theme.spacing(2.5),
    marginBottom: theme.spacing(1),
    backgroundColor: 'transparent',
  }),
);

const TypographyHeaderText = styled(Typography)<TypographyProps>(({ theme }) => ({
  fontSize: theme.typography.caption.fontSize,
  lineHeight: 'normal',
  letterSpacing: '0.21px',
  textTransform: 'none',
  color: theme.palette.text.disabled,
  fontWeight: theme.typography.fontWeightMedium,
}));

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
          ...getSectionTitleColors(theme, skin, isRail),
          ...(isRail
            ? {
                py: 1.25,
                pr: (collapsedNavWidth - navigationBorderWidth - 24) / 8 - 1,
                pl: (collapsedNavWidth - navigationBorderWidth - 24) / 8 + 0.25,
              }
            : { px: 0, py: 1 }),
        }}
      >
        <Divider
          textAlign='left'
          sx={{
            m: 0,
            lineHeight: 'normal',
            ...(isRail
              ? { width: 22 }
              : {
                  width: '100%',
            textTransform: 'none',
                  '&:before, &:after': { top: 7, transform: 'none' },
                  '& .MuiDivider-wrapper': {
                    px: 2.5,
                    fontSize: '0.75rem',
                    letterSpacing: '0.21px',
                  },
                }),
          }}
        >
          {isRail ? null : (
            <TypographyHeaderText noWrap>
              <Translations text={item.sectionTitle} />
            </TypographyHeaderText>
          )}
        </Divider>
      </ListSubheader>
    </CanViewNavSectionTitle>
  );
};

export default VerticalNavSectionTitle;
