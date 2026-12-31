import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';

interface Artwork {
  pattern: RegExp;
  outline: string;
  accent: string;
}
const ARTWORK: Artwork[] = [
  {
    pattern: /ยานยนต์|ช่างยนต์/,
    outline: 'M4 11 7 5H17L20 11M3 12H21V19H3ZM5 19V21M19 19V21',
    accent: 'M6 15H8M16 15H18M11 16H13',
  },
  {
    pattern: /กลโรงงาน|เครื่องกล/,
    outline: 'M3 20H21M5 20V11H9V20M15 20V11H19V20M9 14H15M9 17H15',
    accent: 'M4 4H20V8H14L12 11L10 8H4Z',
  },
  {
    pattern: /เชื่อม|โลหะ/,
    outline: 'M4 5Q12 1 19 5L17 18L12 21L6 18Z',
    accent: 'M7 8H16L15 13H8ZM19 14L22 12M20 17H22M19 20L21 22',
  },
  {
    pattern: /ไฟฟ้า/,
    outline: 'M4 4V9M9 4V9M2 9H11V11Q11 15 6.5 15Q2 15 2 11ZM6.5 15V18Q6.5 21 11 21',
    accent: 'M18 3L13 12H17L15 19L22 9H18Z',
  },
  {
    pattern: /อิเล็กทรอนิกส์/,
    outline: 'M5 5H19V19H5ZM9 2V5M15 2V5M9 19V22M15 19V22M2 9H5M2 15H5M19 9H22M19 15H22',
    accent: 'M9 9H15V15H9Z',
  },
  {
    pattern: /ก่อสร้าง|โยธา/,
    outline: 'M4 15Q4 7 10 6M14 6Q20 7 20 15M2 15H22V18H2Z',
    accent: 'M10 11L9 4H15L14 11M7 19V20H17V19',
  },
  {
    pattern: /สารสนเทศ/,
    outline: 'M2 4H22V17H2ZM12 17V21M8 21H16',
    accent: 'M8 8L5 10.5L8 13M16 8L19 10.5L16 13M13 7L11 14',
  },
  { pattern: /บัญชี/, outline: 'M5 3H19V21H5ZM9 12H10M9 16H10M14 12H15', accent: 'M8 6H16V9H8ZM13 16H16M14.5 14.5V17.5' },
  {
    pattern: /ตลาด/,
    outline: 'M3 9H8L18 4V18L8 14H3ZM6 14L8 20H11L9 15',
    accent: 'M8 9V14M21 7L22 6M21 11H23M21 15L22 16',
  },
  { pattern: /คอมพิวเตอร์|ธุรกิจดิจิทัล/, outline: 'M4 5H20V17H4ZM2 17H22L20 20H4Z', accent: 'M8 14V12M12 14V10M16 14V8' },
  {
    pattern: /โลจิสติกส์/,
    outline:
      'M3 16V5H14V16H9M14 9H18L22 13V16H20M14 16H16M3 16H5M9 17A2 2 0 1 1 5 17A2 2 0 1 1 9 17M20 17A2 2 0 1 1 16 17A2 2 0 1 1 20 17',
    accent: 'M6 9H11M6 12H9',
  },
  { pattern: /สถาปัตยกรรม/, outline: 'M3 20L12 4L21 20ZM8 17H16M12 4V2', accent: 'M12 9V14M6 9Q12 14 18 9' },
  {
    pattern: /ภาษาต่างประเทศ/,
    outline: 'M2 10A8 8 0 0 1 18 9M2 10Q2 17 9 18M3 9H17M10 2Q4 9 9 17M10 2Q14 5 13 9',
    accent: 'M11 12H22V19H19V22L15 19H11ZM15 15.5H18',
  },
  { pattern: /.*/, outline: 'M5 11V17Q12 22 19 17V11M22 9V16', accent: 'M2 8L12 3L22 8L12 13Z' },
];

interface DepartmentIconProps {
  name: string;
  icon?: string | null;
  size?: number;
}

const DepartmentIcon = ({ name, icon, size = 36 }: DepartmentIconProps) => {
  if (icon) {
    return (
      <Avatar
        aria-hidden
        variant='rounded'
        src={icon}
        alt=''
        sx={{ width: size, height: size, bgcolor: 'transparent' }}
      />
    );
  }
  const artwork = ARTWORK.find(({ pattern }) => pattern.test(name)) ?? ARTWORK[ARTWORK.length - 1];
  return (
    <Box
      component='span'
      aria-hidden
      sx={{
        display: 'inline-grid',
        placeItems: 'center',
        flexShrink: 0,
        width: size,
        height: size,
        borderRadius: 'var(--shape-control, 6px)',
        bgcolor: 'color-mix(in srgb, var(--mui-palette-primary-main) 9%, transparent)',
        color: 'text.primary',
        '& path:last-child': { color: 'primary.text', fill: 'currentColor', fillOpacity: 0.18 },
      }}
    >
      <svg
        width='75%'
        height='75%'
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth={1.65}
        strokeLinecap='round'
        strokeLinejoin='round'
      >
        <path d={artwork.outline} />
        <path d={artwork.accent} />
      </svg>
    </Box>
  );
};
export default DepartmentIcon;
