import Box from '@mui/material/Box';
import type { SvgIconProps } from '@mui/material/SvgIcon';
import type { SvgIconComponent } from './lucide';
import {
  AccountSearchOutline,
  AlertOutline,
  ArrowLeft,
  ArrowUp,
  OfficeBuilding as BuildingCommunity,
  CalendarRange,
  CalendarRange as CalendarBlankOutline,
  ChartLine as Analytics,
  ChartLine as AddChart,
  ChevronDown,
  ChevronUp,
  ClipboardTextOutline as ClipboardPulseOutline,
  Close,
  DoorOpen,
  DeleteOffOutline,
  DeleteOutline,
  FileDownloadOutline,
  FileOutput,
  FileImportOutline,
  Fingerprint,
  FlagOutline,
  Globe,
  GoogleClassroom,
  HelpCircleOutline,
  History,
  HomeHeart,
  HomeOutline,
  Inbox,
  Lightbulb,
  LockReset,
  Magnify,
  PaletteOutline,
  PencilOutline,
  Plus,
  School,
  ShieldCheckOutline,
  Sigma,
  HiOutlineThumbDown as ThumbDowns,
  Trophy,
  UploadOutline,
  AccountOutline as UserRound,
  UsersRound,
} from './lucide';

const ICONS = {
  'bi:calendar2-date': CalendarRange,
  'bi:calendar2-month': CalendarRange,
  'bi:calendar2-week': CalendarRange,
  'carbon:analytics': Analytics,
  'fluent:delete-off-24-regular': DeleteOffOutline,
  'fluent:people-error-24-regular': UsersRound,
  'game-icons:trophy': Trophy,
  'healthicons:i-schedule-school-date-time': CalendarRange,
  'heroicons:inbox': Inbox,
  'heroicons:inbox-stack': Inbox,
  'humbleicons:bulb': Lightbulb,
  'ic:round-add-chart': AddChart,
  'icon-park-outline:bad-two': ThumbDowns,
  'icon-park-outline:school': School,
  'icon-park-twotone:flag': FlagOutline,
  'line-md:account': UserRound,
  'material-symbols:room-preferences-outline-rounded': DoorOpen,
  'material-symbols:school-outline': School,
  'mdi:account-search-outline': AccountSearchOutline,
  'mdi:arrow-left': ArrowLeft,
  'mdi:calendar-blank-outline': CalendarBlankOutline,
  'mdi:calendar-range': CalendarRange,
  'mdi:chevron-down': ChevronDown,
  'mdi:chevron-up': ChevronUp,
  'mdi:clipboard-pulse-outline': ClipboardPulseOutline,
  'mdi:close': Close,
  'mdi:fingerprint': Fingerprint,
  'mdi:google-classroom': GoogleClassroom,
  'mdi:home-search-outline': HomeOutline,
  'mdi:home-switch-outline': HomeHeart,
  'mdi:lock-reset': LockReset,
  'mdi:magnify': Magnify,
  'mdi:shield-check-outline': ShieldCheckOutline,
  'mdi:two-factor-authentication': ShieldCheckOutline,
  'mdi:history': History,
  'pepicons-pop:flag': FlagOutline,
  'tabler:arrow-up': ArrowUp,
  'tabler:building-community': BuildingCommunity,
  'tabler:file-download': FileDownloadOutline,
  'tabler:file-export': FileOutput,
  'tabler:file-import': FileImportOutline,
  'tabler:palette': PaletteOutline,
  'tabler:pencil': PencilOutline,
  'tabler:plus': Plus,
  'tabler:school': School,
  'tabler:sum': Sigma,
  'tabler:trash': DeleteOutline,
  'tabler:upload': UploadOutline,
  'tabler:world-upload': Globe,
  'uil:image-upload': UploadOutline,
  warning: AlertOutline,
} satisfies Record<string, typeof HelpCircleOutline>;

interface IconProps extends Omit<SvgIconProps, 'fontSize'> {
  icon: string | SvgIconComponent;
  fontSize?: string | number;
}

const IconifyIcon = ({ icon, fontSize = '1.5rem', sx, ...rest }: IconProps) => {
  const IconComponent =
    typeof icon === 'string'
      ? (ICONS[icon as keyof typeof ICONS] ?? HelpCircleOutline)
      : icon && (typeof icon === 'function' || typeof icon === 'object')
        ? icon
        : HelpCircleOutline;

  return <IconComponent fontSize={fontSize} sx={sx} {...rest} />;
};

export default IconifyIcon;

type SemanticColor = 'primary' | 'secondary' | 'success' | 'warning' | 'info' | 'error';

interface ColorIconProps {
  icon: string;
  color?: SemanticColor;
  fontSize?: string | number;
  opacity?: number;
}

/** Wraps a theme-colored Lucide icon in an inline element. */
export const ColorIcon = ({ icon, color, fontSize = '1rem', opacity = 0.8 }: ColorIconProps) => (
  <Box
    component='span'
    sx={{
      color: color ? `${color}.main` : 'inherit',
      display: 'inline-flex',
      flexShrink: 0,
      opacity,
    }}
  >
    <IconifyIcon icon={icon} fontSize={fontSize} />
  </Box>
);
