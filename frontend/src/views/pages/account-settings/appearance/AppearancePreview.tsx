import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { AccountGroup } from '@/@core/components/icon/lucide';

import StatItem from '@/@core/components/stat-item';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

const MENU_WIDTHS = ['70%', '55%', '80%', '60%'];

/** A miniature of the app. It is only a picture, so it is hidden from assistive technology and cannot be used. */
const AppearancePreview = () => (
  <Box
    id='appearance-preview'
    aria-hidden
    inert
    sx={{
      display: 'flex',
      overflow: 'hidden',
      borderRadius: SHAPE_TOKENS.surface,
      backgroundColor: 'background.default',
    }}
  >
    <Stack sx={{ display: { xs: 'none', sm: 'flex' }, width: 128, flexShrink: 0, gap: 2, p: 3 }}>
      <Box
        sx={{
          height: 26,
          borderRadius: SHAPE_TOKENS.control,
          background: (theme) =>
            `linear-gradient(98deg, ${theme.palette.customColors.primaryGradient}, ${theme.palette.primary.main} 94%)`,
        }}
      />
      {MENU_WIDTHS.map((width) => (
        <Box
          key={width}
          sx={{
            height: 8,
            width,
            mx: 2,
            my: 1.5,
            borderRadius: SHAPE_TOKENS.control,
            backgroundColor: 'action.selected',
          }}
        />
      ))}
    </Stack>
    <Stack sx={{ flex: 1, minWidth: 0, gap: 3, p: 3 }}>
      <Stack
        sx={{
          gap: 4,
          p: 4,
          borderRadius: SHAPE_TOKENS.surface,
          backgroundColor: 'background.paper',
          border: 1,
          borderColor: 'divider',
        }}
      >
        <Stack direction='row' useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center', gap: 3 }}>
          <Box sx={{ flex: 1 }}>
            <StatItem label='หัวข้อ' value='ตัวเลข' icon={<AccountGroup />} color='primary' />
          </Box>
          <StatusBadge tone='primary' label='ป้าย' />
        </Stack>
        <LinearProgress variant='determinate' value={65} sx={{ height: 8, borderRadius: SHAPE_TOKENS.control }} />
        <Typography variant='body2'>ข้อความในหน้าจะมีขนาดและสีแบบนี้</Typography>
        <Stack direction='row' useFlexGap sx={{ flexWrap: 'wrap', gap: 2 }}>
          <Button tabIndex={-1} variant='contained' size='small'>
            ปุ่มหลัก
          </Button>
          <Button tabIndex={-1} variant='outlined' size='small'>
            ปุ่มรอง
          </Button>
        </Stack>
      </Stack>
    </Stack>
  </Box>
);

export default AppearancePreview;
