import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { Theme } from '@mui/material/styles';
import type { ReactElement } from 'react';

import { AccountGroup, AccountSchool, HumanMaleBoard, ShieldCheckOutline } from '@/@core/components/icon/lucide';
import { FONT_WEIGHTS } from '@/@core/theme/tokens';
import { ROLES, ROLE_LABELS, type PermissionRole } from '@/configs/permissions';

interface RoleTabsProps {
  role: PermissionRole;
  onChange: (role: PermissionRole) => void;
}

const ROLE_ICONS: Record<PermissionRole, ReactElement> = {
  Admin: <ShieldCheckOutline fontSize='small' />,
  Teacher: <HumanMaleBoard fontSize='small' />,
  Student: <AccountSchool fontSize='small' />,
  Parent: <AccountGroup fontSize='small' />,
};

// Same movement as the section menu of the account settings page
const SLIDE = '220ms cubic-bezier(0.25, 0.8, 0.25, 1)';

/** แท็บบทบาท: แนวตั้งข้างเนื้อหาบนจอกว้าง และแถวเลื่อนได้เหนือเนื้อหาบนจอเล็ก */
const RoleTabs = ({ role, onChange }: RoleTabsProps) => {
  const isWide = useMediaQuery((theme: Theme) => theme.breakpoints.up('md'), { noSsr: true });

  return (
    <Tabs
      id='permissions-role-tabs'
      value={role}
      onChange={(_event, value: PermissionRole) => onChange(value)}
      aria-label='บทบาท'
      orientation={isWide ? 'vertical' : 'horizontal'}
      variant='scrollable'
      scrollButtons={isWide ? false : 'auto'}
      sx={{
        minHeight: 0,
        m: 0,
        border: 0,
        '& .MuiTabs-list': { gap: 1, position: 'relative', zIndex: 1 },
        // The indicator is the box behind the open tab, so it slides to the next one
        '& .MuiTabs-indicator': {
          ...(isWide ? { width: '100%' } : { height: '100%' }),
          boxSizing: 'border-box',
          bgcolor: 'background.paper',
          border: 1,
          borderColor: 'divider',
          borderRadius: 'var(--shape-control, 6px)',
          transition: `top ${SLIDE}, left ${SLIDE}, width ${SLIDE}, height ${SLIDE}`,
          '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
        },
        '& .MuiTab-root': {
          minWidth: 0,
          minHeight: 44,
          px: 3,
          py: 2,
          gap: 2,
          justifyContent: 'flex-start',
          textAlign: 'left',
          textTransform: 'none',
          fontWeight: FONT_WEIGHTS.regular,
          color: 'text.secondary',
          borderRadius: 'var(--shape-control, 6px)',
          transition: `color ${SLIDE}, background-color ${SLIDE}`,
          '& .MuiTab-icon': { m: 0, transition: `color ${SLIDE}` },
          '@media (prefers-reduced-motion: reduce)': { '&, & .MuiTab-icon': { transition: 'none' } },
          '&:hover': { bgcolor: 'action.hover' },
          '&.Mui-selected': {
            color: 'text.primary',
            fontWeight: FONT_WEIGHTS.medium,
            bgcolor: 'transparent',
            '& .MuiTab-icon': { color: 'primary.main' },
          },
          '&.Mui-focusVisible': { outline: 2, outlineColor: 'primary.main', outlineOffset: -2 },
        },
      }}
    >
      {ROLES.map((value) => (
        <Tab
          key={value}
          id={`permissions-tab-${value}`}
          aria-controls='permissions-role-panel'
          value={value}
          icon={ROLE_ICONS[value]}
          iconPosition='start'
          label={ROLE_LABELS[value]}
        />
      ))}
    </Tabs>
  );
};

export default RoleTabs;
