import Box from '@mui/material/Box';
import ListSubheader from '@mui/material/ListSubheader';
import type { AutocompleteRenderGroupParams } from '@mui/material/Autocomplete';
import type { ReactNode } from 'react';

/** แสดงไอคอนที่หัวกลุ่มโดยคงรายการตัวเลือกของ Autocomplete */
export const renderOptionGroup =
  (getIcon: (group: string) => ReactNode) =>
  ({ key, group, children }: AutocompleteRenderGroupParams): ReactNode => (
    <li key={key}>
      {group && (
        <ListSubheader
          component='div'
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            py: 1.5,
            px: 2,
            lineHeight: 1.5,
            color: 'text.primary',
            fontWeight: 600,
            bgcolor: 'background.paper',
          }}
        >
          {getIcon(group)}
          {group}
        </ListSubheader>
      )}
      <Box component='ul' sx={{ p: 0, m: 0 }}>
        {children}
      </Box>
    </li>
  );
