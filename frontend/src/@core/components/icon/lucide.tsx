import SvgIcon, { type SvgIconProps } from '@mui/material/SvgIcon';
import { forwardRef, type ComponentRef, type ComponentType } from 'react';
import type { ElementType } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowLeft as LucideArrowLeft,
  ArrowDown as LucideArrowDown,
  ArrowUp as LucideArrowUp,
  Award as LucideAward,
  BookOpen as LucideBookOpen,
  BriefcaseBusiness as LucideBriefcaseBusiness,
  Building2 as LucideBuilding2,
  CalendarClock as LucideCalendarClock,
  CalendarDays as LucideCalendarDays,
  CalendarPlus as LucideCalendarPlus,
  CalendarRange as LucideCalendarRange,
  ChartColumn as LucideChartColumn,
  ChartNoAxesCombined as LucideChartNoAxesCombined,
  Check as LucideCheck,
  ChevronDown as LucideChevronDown,
  ChevronLeft as LucideChevronLeft,
  ChevronRight as LucideChevronRight,
  ChevronUp as LucideChevronUp,
  ChevronsUpDown as LucideChevronsUpDown,
  Circle as LucideCircle,
  CircleAlert as LucideCircleAlert,
  CircleCheck as LucideCircleCheck,
  CircleHelp as LucideCircleHelp,
  CircleUserRound as LucideCircleUserRound,
  CircleX as LucideCircleX,
  ClipboardCheck as LucideClipboardCheck,
  ClipboardClock as LucideClipboardClock,
  ClipboardList as LucideClipboardList,
  Clock3 as LucideClock3,
  Copy as LucideCopy,
  DatabaseBackup as LucideDatabaseBackup,
  Dices as LucideDices,
  DoorOpen as LucideDoorOpen,
  Download as LucideDownload,
  Ellipsis as LucideEllipsis,
  ExternalLink as LucideExternalLink,
  Eye as LucideEye,
  EyeOff as LucideEyeOff,
  FileDown as LucideFileDown,
  FileInput as LucideFileInput,
  FileOutput as LucideFileOutput,
  FileSpreadsheet as LucideFileSpreadsheet,
  Fingerprint as LucideFingerprint,
  Flag as LucideFlag,
  Globe as LucideGlobe,
  GraduationCap as LucideGraduationCap,
  HandHeart as LucideHandHeart,
  HeartHandshake as LucideHeartHandshake,
  History as LucideHistory,
  House as LucideHouse,
  HouseHeart as LucideHouseHeart,
  IdCard as LucideIdCard,
  Image as LucideImage,
  Inbox as LucideInbox,
  KeyRound as LucideKeyRound,
  Laptop as LucideLaptop,
  LayoutDashboard as LucideLayoutDashboard,
  Lightbulb as LucideLightbulb,
  LockKeyhole as LucideLockKeyhole,
  LogIn as LucideLogIn,
  LogOut as LucideLogOut,
  Mail as LucideMail,
  MapPin as LucideMapPin,
  Medal as LucideMedal,
  Menu as LucideMenu,
  Moon as LucideMoon,
  Network as LucideNetwork,
  OctagonAlert as LucideOctagonAlert,
  Palette as LucidePalette,
  PanelLeft as LucidePanelLeft,
  PencilLine as LucidePencilLine,
  CirclePlus as LucideCirclePlus,
  Plus as LucidePlus,
  Presentation as LucidePresentation,
  Printer as LucidePrinter,
  RotateCcw as LucideRotateCcw,
  Save as LucideSave,
  School as LucideSchool,
  Search as LucideSearch,
  Settings as LucideSettings,
  Shield as LucideShield,
  ShieldCheck as LucideShieldCheck,
  Sigma as LucideSigma,
  SquareCheck as LucideSquareCheck,
  Star as LucideStar,
  Sun as LucideSun,
  ThumbsDown as LucideThumbsDown,
  Trash2 as LucideTrash2,
  TriangleAlert as LucideTriangleAlert,
  Trophy as LucideTrophy,
  Upload as LucideUpload,
  UserRoundCheck as LucideUserRoundCheck,
  UserRoundClock as LucideUserRoundClock,
  UserRoundCog as LucideUserRoundCog,
  UserRoundPen as LucideUserRoundPen,
  UserRoundPlus as LucideUserRoundPlus,
  UserRoundSearch as LucideUserRoundSearch,
  UserRoundX as LucideUserRoundX,
  UsersRound as LucideUsersRound,
  X as LucideX,
} from 'lucide-react';

export interface LucideMuiIconProps extends Omit<SvgIconProps, 'color' | 'fontSize'> {
  color?: string;
  fontSize?: string | number;
  size?: string | number;
}

export type SvgIconComponent = ComponentType<LucideMuiIconProps>;

const fontSizeMap: Record<string, string> = {
  inherit: 'inherit',
  small: '1.25rem',
  medium: '1.5rem',
  large: '2.1875rem',
};

const withSx = (Icon: LucideIcon): SvgIconComponent => {
  const AdaptedIcon = forwardRef<ComponentRef<LucideIcon>, LucideMuiIconProps>((props, ref) => {
    const {
      sx,
      fontSize = 'medium',
      size,
      color = 'inherit',
      titleAccess,
      component: _component,
      inheritViewBox: _inheritViewBox,
      viewBox: _viewBox,
      ...iconProps
    } = props;
    const resolvedColor = color === 'inherit' ? 'inherit' : color === 'action' ? 'text.secondary' : `${color}.main`;
    const effectiveSize = size ?? fontSize;
    const resolvedFontSize =
      typeof effectiveSize === 'number' ? `${effectiveSize}px` : (fontSizeMap[effectiveSize] ?? effectiveSize);
    const sizeProp = { size: '1em' } as SvgIconProps & { size: string };

    return (
      <SvgIcon
        {...iconProps}
        {...sizeProp}
        ref={ref}
        component={Icon as ElementType}
        inheritViewBox
        fontSize='inherit'
        titleAccess={titleAccess}
        sx={[
          {
            color: resolvedColor,
            fill: 'none',
            stroke: 'currentColor',
            fontSize: resolvedFontSize,
            verticalAlign: 'middle',
          },
          ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
        ]}
      />
    );
  });
  AdaptedIcon.displayName = `Lucide(${Icon.displayName ?? 'Icon'})`;
  return AdaptedIcon;
};

export const AccessTimeOutlined = withSx(LucideClock3);
export const AccountCancelOutline = withSx(LucideUserRoundX);
export const AccountCheck = withSx(LucideUserRoundCheck);
export const AccountCheckOutline = withSx(LucideUserRoundCheck);
export const AccountClock = withSx(LucideUserRoundClock);
export const AccountEdit = withSx(LucideUserRoundPen);
export const AccountEditOutline = withSx(LucideUserRoundPen);
export const AccountGroup = withSx(LucideUsersRound);
export const AccountLockOutline = withSx(LucideUserRoundCog);
export const AccountOff = withSx(LucideUserRoundX);
export const AccountOutline = withSx(LucideCircleUserRound);
export const AccountPlus = withSx(LucideUserRoundPlus);
export const AccountPlusOutline = withSx(LucideUserRoundPlus);
export const AccountSchool = withSx(LucideGraduationCap);
export const AccountSearchOutline = withSx(LucideUserRoundSearch);
export const AlertCircle = withSx(LucideCircleAlert);
export const AlertCircleOutline = withSx(LucideCircleAlert);
export const AlertOctagramOutline = withSx(LucideOctagonAlert);
export const AlertOutline = withSx(LucideTriangleAlert);
export const ArrowLeft = withSx(LucideArrowLeft);
export const ArrowDown = withSx(LucideArrowDown);
export const ArrowUp = withSx(LucideArrowUp);
export const BookOpenVariant = withSx(LucideBookOpen);
export const Briefcase = withSx(LucideBriefcaseBusiness);
export const BriefcasePlusOutline = withSx(LucideBriefcaseBusiness);
export const BsClipboardData = withSx(LucideClipboardList);
export const BsPrinter = withSx(LucidePrinter);
export const BsXCircle = withSx(LucideCircleX);
export const CalendarPlus = withSx(LucideCalendarPlus);
export const CalendarRange = withSx(LucideCalendarRange);
export const CalendarRefreshOutline = withSx(LucideCalendarClock);
export const CasinoOutlined = withSx(LucideDices);
export const Certificate = withSx(LucideAward);
export const ChartBar = withSx(LucideChartColumn);
export const ChartLine = withSx(LucideChartNoAxesCombined);
export const Check = withSx(LucideCheck);
export const CheckCircleOutline = withSx(LucideCircleCheck);
export const CheckboxOutline = withSx(LucideSquareCheck);
export const ChevronDown = withSx(LucideChevronDown);
export const ChevronLeft = withSx(LucideChevronLeft);
export const ChevronRight = withSx(LucideChevronRight);
export const ChevronsUpDown = withSx(LucideChevronsUpDown);
export const ChevronUp = withSx(LucideChevronUp);
export const CircleOutline = withSx(LucideCircle);
export const ClipboardCheck = withSx(LucideClipboardCheck);
export const ClipboardCheckOutline = withSx(LucideClipboardCheck);
export const ClipboardTextClock = withSx(LucideClipboardClock);
export const ClipboardTextOutline = withSx(LucideClipboardList);
export const ClockOutline = withSx(LucideClock3);
export const Close = withSx(LucideX);
export const CloseCircleOutline = withSx(LucideCircleX);
export const CogOutline = withSx(LucideSettings);
export const ContentCopy = withSx(LucideCopy);
export const ContentCopyRounded = withSx(LucideCopy);
export const ContentSaveEditOutline = withSx(LucideSave);
export const ContentSaveOutline = withSx(LucideSave);
export const DatabaseExportOutline = withSx(LucideDatabaseBackup);
export const DeleteOffOutline = withSx(LucideTrash2);
export const DeleteOutline = withSx(LucideTrash2);
export const DeleteOutlineRounded = withSx(LucideTrash2);
export const DoorOpen = withSx(LucideDoorOpen);
export const DotsHorizontal = withSx(LucideEllipsis);
export const DownloadRounded = withSx(LucideDownload);
export const EmailOutline = withSx(LucideMail);
export const EventNoteOutlined = withSx(LucideCalendarDays);
export const EyeOffOutline = withSx(LucideEyeOff);
export const EyeOutline = withSx(LucideEye);
export const FaFileExcel = withSx(LucideFileSpreadsheet);
export const FcCalendar = withSx(LucideCalendarDays);
export const FiSettings = withSx(LucideSettings);
export const FileDownloadOutline = withSx(LucideFileDown);
export const FileDownloadOutlined = withSx(LucideFileDown);
export const FileImportOutline = withSx(LucideFileInput);
export const FileOutput = withSx(LucideFileOutput);
export const Fingerprint = withSx(LucideFingerprint);
export const FlagOutline = withSx(LucideFlag);
export const FormTextboxPassword = withSx(LucideKeyRound);
export const Globe = withSx(LucideGlobe);
export const GoogleClassroom = withSx(LucideSchool);
export const HandHeart = withSx(LucideHandHeart);
export const HeartHandshake = withSx(LucideHeartHandshake);
export const HelpCircleOutline = withSx(LucideCircleHelp);
export const HiOutlineStar = withSx(LucideStar);
export const HiOutlineThumbDown = withSx(LucideThumbsDown);
export const HiStar = withSx(LucideStar);
export const HiThumbDown = withSx(LucideThumbsDown);
export const History = withSx(LucideHistory);
export const HomeHeart = withSx(LucideHouseHeart);
export const HomeOutline = withSx(LucideHouse);
export const HowToRegOutlined = withSx(LucideUserRoundCheck);
export const HumanMaleBoard = withSx(LucidePresentation);
export const IdCard = withSx(LucideIdCard);
export const ImageOutline = withSx(LucideImage);
export const Inbox = withSx(LucideInbox);
export const KeyRounded = withSx(LucideKeyRound);
export const Laptop = withSx(LucideLaptop);
export const Lightbulb = withSx(LucideLightbulb);
export const LockOutline = withSx(LucideLockKeyhole);
export const LockReset = withSx(LucideLockKeyhole);
export const Login = withSx(LucideLogIn);
export const LogoutVariant = withSx(LucideLogOut);
export const Magnify = withSx(LucideSearch);
export const MapPin = withSx(LucideMapPin);
export const MedalOutline = withSx(LucideMedal);
export const Menu = withSx(LucideMenu);
export const Network = withSx(LucideNetwork);
export const OfficeBuilding = withSx(LucideBuilding2);
export const OpenInNew = withSx(LucideExternalLink);
export const PaletteOutline = withSx(LucidePalette);
export const PanelLeft = withSx(LucidePanelLeft);
export const PencilLine = withSx(LucidePencilLine);
export const PencilOutline = withSx(LucidePencilLine);
export const PersonOffOutlined = withSx(LucideUserRoundX);
export const PlusCircle = withSx(LucideCirclePlus);
export const Plus = withSx(LucidePlus);
export const RestartAltOutlined = withSx(LucideRotateCcw);
export const Restore = withSx(LucideRotateCcw);
export const RiArrowUpLine = withSx(LucideArrowUp);
export const RiGraduationCapLine = withSx(LucideGraduationCap);
export const RiSurveyLine = withSx(LucideClipboardList);
export const RiTeamLine = withSx(LucideUsersRound);
export const School = withSx(LucideSchool);
export const ShieldCheckOutline = withSx(LucideShieldCheck);
export const ShieldOutline = withSx(LucideShield);
export const Sigma = withSx(LucideSigma);
export const Star = withSx(LucideStar);
export const StarOutline = withSx(LucideStar);
export const TbChartBar = withSx(LucideChartColumn);
export const TrayArrowUp = withSx(LucideUpload);
export const Trophy = withSx(LucideTrophy);
export const TwoFactorAuthentication = withSx(LucideShieldCheck);
export const UploadOutline = withSx(LucideUpload);
export const UsersRound = withSx(LucideUsersRound);
export const ViewDashboardOutline = withSx(LucideLayoutDashboard);
export const VisibilityOffRounded = withSx(LucideEyeOff);
export const VisibilityRounded = withSx(LucideEye);
export const WeatherNight = withSx(LucideMoon);
export const WeatherSunny = withSx(LucideSun);
export const WorkOutlineOutlined = withSx(LucideBriefcaseBusiness);
