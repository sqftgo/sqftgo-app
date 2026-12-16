/**
 * App icon set — Hugeicons (stroke rounded), matching the Figma library "03 · Icons".
 * Every screen imports icons from here, so this file is the only place that knows the
 * icon library. Each icon is imported from its own module to keep the bundle small.
 */
import React from "react";
import Svg, { Circle, Ellipse, Line, Path, Polygon, Polyline, Rect, type SvgProps } from "react-native-svg";

import HgAdd01Icon from "@hugeicons/core-free-icons/Add01Icon";
import HgMapsIcon from "@hugeicons/core-free-icons/MapsIcon";
import HgAddCircleIcon from "@hugeicons/core-free-icons/AddCircleIcon";
import HgAnalytics01Icon from "@hugeicons/core-free-icons/Analytics01Icon";
import HgArchive01Icon from "@hugeicons/core-free-icons/Archive01Icon";
import HgArrowDown01Icon from "@hugeicons/core-free-icons/ArrowDown01Icon";
import HgArrowLeft01Icon from "@hugeicons/core-free-icons/ArrowLeft01Icon";
import HgArrowRight01Icon from "@hugeicons/core-free-icons/ArrowRight01Icon";
import HgArrowRight02Icon from "@hugeicons/core-free-icons/ArrowRight02Icon";
import HgArrowUp01Icon from "@hugeicons/core-free-icons/ArrowUp01Icon";
import HgBankIcon from "@hugeicons/core-free-icons/BankIcon";
import HgBathtub01Icon from "@hugeicons/core-free-icons/Bathtub01Icon";
import HgBedDoubleIcon from "@hugeicons/core-free-icons/BedDoubleIcon";
import HgBedIcon from "@hugeicons/core-free-icons/BedIcon";
import HgBookmark01Icon from "@hugeicons/core-free-icons/Bookmark01Icon";
import HgBriefcase01Icon from "@hugeicons/core-free-icons/Briefcase01Icon";
import HgBuilding03Icon from "@hugeicons/core-free-icons/Building03Icon";
import HgCalculatorIcon from "@hugeicons/core-free-icons/CalculatorIcon";
import HgCalendar03Icon from "@hugeicons/core-free-icons/Calendar03Icon";
import HgCallIcon from "@hugeicons/core-free-icons/CallIcon";
import HgCallIncoming01Icon from "@hugeicons/core-free-icons/CallIncoming01Icon";
import HgCamera01Icon from "@hugeicons/core-free-icons/Camera01Icon";
import HgCancel01Icon from "@hugeicons/core-free-icons/Cancel01Icon";
import HgCastleIcon from "@hugeicons/core-free-icons/CastleIcon";
import HgChartIncreaseIcon from "@hugeicons/core-free-icons/ChartIncreaseIcon";
import HgChatting01Icon from "@hugeicons/core-free-icons/Chatting01Icon";
import HgCheckmarkCircle02Icon from "@hugeicons/core-free-icons/CheckmarkCircle02Icon";
import HgCity01Icon from "@hugeicons/core-free-icons/City01Icon";
import HgClock01Icon from "@hugeicons/core-free-icons/Clock01Icon";
import HgCompass01Icon from "@hugeicons/core-free-icons/Compass01Icon";
import HgCreditCardIcon from "@hugeicons/core-free-icons/CreditCardIcon";
import HgDashboardSquare01Icon from "@hugeicons/core-free-icons/DashboardSquare01Icon";
import HgDelete02Icon from "@hugeicons/core-free-icons/Delete02Icon";
import HgDeliveryTruck01Icon from "@hugeicons/core-free-icons/DeliveryTruck01Icon";
import HgDiamondIcon from "@hugeicons/core-free-icons/DiamondIcon";
import HgDropletIcon from "@hugeicons/core-free-icons/DropletIcon";
import HgFactory01Icon from "@hugeicons/core-free-icons/Factory01Icon";
import HgFavouriteIcon from "@hugeicons/core-free-icons/FavouriteIcon";
import HgFile02Icon from "@hugeicons/core-free-icons/File02Icon";
import HgFileSearchIcon from "@hugeicons/core-free-icons/FileSearchIcon";
import HgFileStarIcon from "@hugeicons/core-free-icons/FileStarIcon";
import HgFileValidationIcon from "@hugeicons/core-free-icons/FileValidationIcon";
import HgFilterHorizontalIcon from "@hugeicons/core-free-icons/FilterHorizontalIcon";
import HgFlashIcon from "@hugeicons/core-free-icons/FlashIcon";
import HgFlowerIcon from "@hugeicons/core-free-icons/FlowerIcon";
import HgGarageIcon from "@hugeicons/core-free-icons/GarageIcon";
import HgGlobe02Icon from "@hugeicons/core-free-icons/Globe02Icon";
import HgGridViewIcon from "@hugeicons/core-free-icons/GridViewIcon";
import HgHammerIcon from "@hugeicons/core-free-icons/HammerIcon";
import HgHelpCircleIcon from "@hugeicons/core-free-icons/HelpCircleIcon";
import HgHome01Icon from "@hugeicons/core-free-icons/Home01Icon";
import HgHome03Icon from "@hugeicons/core-free-icons/Home03Icon";
import HgInboxIcon from "@hugeicons/core-free-icons/InboxIcon";
import HgInformationCircleIcon from "@hugeicons/core-free-icons/InformationCircleIcon";
import HgKey01Icon from "@hugeicons/core-free-icons/Key01Icon";
import HgLeaf01Icon from "@hugeicons/core-free-icons/Leaf01Icon";
import HgLocation01Icon from "@hugeicons/core-free-icons/Location01Icon";
import HgLockPasswordIcon from "@hugeicons/core-free-icons/LockPasswordIcon";
import HgLogout01Icon from "@hugeicons/core-free-icons/Logout01Icon";
import HgMagicWand01Icon from "@hugeicons/core-free-icons/MagicWand01Icon";
import HgMail01Icon from "@hugeicons/core-free-icons/Mail01Icon";
import HgMaximize01Icon from "@hugeicons/core-free-icons/Maximize01Icon";
import HgMoney01Icon from "@hugeicons/core-free-icons/Money01Icon";
import HgNotification01Icon from "@hugeicons/core-free-icons/Notification01Icon";
import HgNotificationOff01Icon from "@hugeicons/core-free-icons/NotificationOff01Icon";
import HgPackageIcon from "@hugeicons/core-free-icons/PackageIcon";
import HgPackageMovingIcon from "@hugeicons/core-free-icons/PackageMovingIcon";
import HgPaintBoardIcon from "@hugeicons/core-free-icons/PaintBoardIcon";
import HgPenTool01Icon from "@hugeicons/core-free-icons/PenTool01Icon";
import HgPencilEdit02Icon from "@hugeicons/core-free-icons/PencilEdit02Icon";
import HgPiggyBankIcon from "@hugeicons/core-free-icons/PiggyBankIcon";
import HgRefreshIcon from "@hugeicons/core-free-icons/RefreshIcon";
import HgRulerIcon from "@hugeicons/core-free-icons/RulerIcon";
import HgSearch01Icon from "@hugeicons/core-free-icons/Search01Icon";
import HgSecurityCheckIcon from "@hugeicons/core-free-icons/SecurityCheckIcon";
import HgSentIcon from "@hugeicons/core-free-icons/SentIcon";
import HgSettings01Icon from "@hugeicons/core-free-icons/Settings01Icon";
import HgShare08Icon from "@hugeicons/core-free-icons/Share08Icon";
import HgShield01Icon from "@hugeicons/core-free-icons/Shield01Icon";
import HgShoppingBag01Icon from "@hugeicons/core-free-icons/ShoppingBag01Icon";
import HgSofa01Icon from "@hugeicons/core-free-icons/Sofa01Icon";
import HgSourceCodeIcon from "@hugeicons/core-free-icons/SourceCodeIcon";
import HgSparklesIcon from "@hugeicons/core-free-icons/SparklesIcon";
import HgStarIcon from "@hugeicons/core-free-icons/StarIcon";
import HgStore01Icon from "@hugeicons/core-free-icons/Store01Icon";
import HgTaskDone01Icon from "@hugeicons/core-free-icons/TaskDone01Icon";
import HgTick02Icon from "@hugeicons/core-free-icons/Tick02Icon";
import HgTickDouble03Icon from "@hugeicons/core-free-icons/TickDouble03Icon";
import HgToolsIcon from "@hugeicons/core-free-icons/ToolsIcon";
import HgTrain01Icon from "@hugeicons/core-free-icons/Train01Icon";
import HgTruckIcon from "@hugeicons/core-free-icons/TruckIcon";
import HgUserGroupIcon from "@hugeicons/core-free-icons/UserGroupIcon";
import HgUserIcon from "@hugeicons/core-free-icons/UserIcon";
import HgViewIcon from "@hugeicons/core-free-icons/ViewIcon";
import HgViewOffIcon from "@hugeicons/core-free-icons/ViewOffIcon";
import HgWallet01Icon from "@hugeicons/core-free-icons/Wallet01Icon";
import HgWashingMachineIcon from "@hugeicons/core-free-icons/WashingMachineIcon";
import HgWifiOff01Icon from "@hugeicons/core-free-icons/WifiOff01Icon";
import HgWrench01Icon from "@hugeicons/core-free-icons/Wrench01Icon";

export interface IconProps extends Omit<SvgProps, "color"> {
  size?: number;
  color?: string;
  strokeWidth?: number | string;
}

export type IconComponent = React.ComponentType<IconProps>;
export type LucideIcon = IconComponent;

type IconNode = readonly (readonly [string, Readonly<Record<string, string | number>>])[];

const ELEMENTS: Record<string, React.ComponentType<any>> = {
  path: Path,
  circle: Circle,
  ellipse: Ellipse,
  rect: Rect,
  line: Line,
  polygon: Polygon,
  polyline: Polyline,
};

/** Hugeicons default stroke; Figma draws icons at 1.5. */
const DEFAULT_STROKE = 1.5;

function makeIcon(node: IconNode, name: string): IconComponent {
  const Icon = React.forwardRef<Svg, IconProps>(
    ({ size, width, height, color = "currentColor", strokeWidth, fill, ...props }, ref) => {
      const stroke = strokeWidth ?? DEFAULT_STROKE;
      // Callers pass fill (e.g. a saved heart) to fill the outline; "transparent"/"none" keeps it hollow.
      const shapeFill = typeof fill === "string" && fill !== "transparent" && fill !== "none" ? fill : "none";
      return (
        <Svg ref={ref} width={width ?? size ?? 24} height={height ?? size ?? 24} viewBox="0 0 24 24" fill="none" {...props}>
          {node.map(([tag, attrs], i) => {
            const El = ELEMENTS[tag];
            if (!El) return null;
            const { key, ...rest } = attrs as Record<string, string | number>;
            const resolved: Record<string, string | number> = {};
            for (const [k, v] of Object.entries(rest)) resolved[k] = v === "currentColor" ? color : v;
            if (resolved.stroke) resolved.strokeWidth = stroke;
            if (!("fill" in rest)) resolved.fill = shapeFill;
            return <El key={String(key ?? i)} {...resolved} />;
          })}
        </Svg>
      );
    },
  );
  Icon.displayName = name;
  return Icon;
}

export const ArrowRight = makeIcon(HgArrowRight02Icon, "ArrowRight");
export const Bathroom = makeIcon(HgBathtub01Icon, "Bathroom");
export const Bed = makeIcon(HgBedIcon, "Bed");
export const Maps = makeIcon(HgMapsIcon, "Maps");
export const BedReady = makeIcon(HgBedDoubleIcon, "BedReady");
export const Bell = makeIcon(HgNotification01Icon, "Bell");
export const BellOff = makeIcon(HgNotificationOff01Icon, "BellOff");
export const Bookmark = makeIcon(HgBookmark01Icon, "Bookmark");
export const Building = makeIcon(HgBuilding03Icon, "Building");
export const Community = makeIcon(HgCity01Icon, "Community");
export const Calendar = makeIcon(HgCalendar03Icon, "Calendar");
export const ChatBubble = makeIcon(HgChatting01Icon, "ChatBubble");
export const Check = makeIcon(HgTick02Icon, "Check");
export const CheckDouble = makeIcon(HgTickDouble03Icon, "CheckDouble");
export const CheckCircle = makeIcon(HgCheckmarkCircle02Icon, "CheckCircle");
export const Clock = makeIcon(HgClock01Icon, "Clock");
export const Code = makeIcon(HgSourceCodeIcon, "Code");
export const Compass = makeIcon(HgCompass01Icon, "Compass");
export const ControlSlider = makeIcon(HgFilterHorizontalIcon, "ControlSlider");
export const CreditCard = makeIcon(HgCreditCardIcon, "CreditCard");
export const Dashboard = makeIcon(HgDashboardSquare01Icon, "Dashboard");
export const DocStar = makeIcon(HgFileStarIcon, "DocStar");
export const Droplet = makeIcon(HgDropletIcon, "Droplet");
export const EditPencil = makeIcon(HgPencilEdit02Icon, "EditPencil");
export const Eye = makeIcon(HgViewIcon, "Eye");
export const EyeClosed = makeIcon(HgViewOffIcon, "EyeClosed");
export const Flash = makeIcon(HgFlashIcon, "Flash");
export const Globe = makeIcon(HgGlobe02Icon, "Globe");
export const GraphUp = makeIcon(HgChartIncreaseIcon, "GraphUp");
export const Group = makeIcon(HgUserGroupIcon, "Group");
export const Heart = makeIcon(HgFavouriteIcon, "Heart");
export const HelpCircle = makeIcon(HgHelpCircleIcon, "HelpCircle");
export const Home = makeIcon(HgHome01Icon, "Home");
export const InfoCircle = makeIcon(HgInformationCircleIcon, "InfoCircle");
export const Key = makeIcon(HgKey01Icon, "Key");
export const Lock = makeIcon(HgLockPasswordIcon, "Lock");
export const LogOut = makeIcon(HgLogout01Icon, "LogOut");
export const Mail = makeIcon(HgMail01Icon, "Mail");
export const MailIn = makeIcon(HgInboxIcon, "MailIn");
export const MapPin = makeIcon(HgLocation01Icon, "MapPin");
export const Maximize = makeIcon(HgMaximize01Icon, "Maximize");
export const NavArrowDown = makeIcon(HgArrowDown01Icon, "NavArrowDown");
export const NavArrowLeft = makeIcon(HgArrowLeft01Icon, "NavArrowLeft");
export const NavArrowRight = makeIcon(HgArrowRight01Icon, "NavArrowRight");
export const NavArrowUp = makeIcon(HgArrowUp01Icon, "NavArrowUp");
export const Page = makeIcon(HgFile02Icon, "Page");
export const PageSearch = makeIcon(HgFileSearchIcon, "PageSearch");
export const Phone = makeIcon(HgCallIcon, "Phone");
export const Wallet = makeIcon(HgWallet01Icon, "Wallet");
export const Archive = makeIcon(HgArchive01Icon, "Archive");
export const Bank = makeIcon(HgBankIcon, "Bank");
export const Calculator = makeIcon(HgCalculatorIcon, "Calculator");
export const Camera = makeIcon(HgCamera01Icon, "Camera");
export const Cash = makeIcon(HgMoney01Icon, "Cash");
export const DeliveryTruck = makeIcon(HgDeliveryTruck01Icon, "DeliveryTruck");
export const DesignPencil = makeIcon(HgPenTool01Icon, "DesignPencil");
export const DocMagnifyingGlass = makeIcon(HgFileSearchIcon, "DocMagnifyingGlass");
export const Flower = makeIcon(HgFlowerIcon, "Flower");
export const Garage = makeIcon(HgGarageIcon, "Garage");
export const Hammer = makeIcon(HgHammerIcon, "Hammer");
export const HistoricShield = makeIcon(HgCastleIcon, "HistoricShield");
export const HomeSimple = makeIcon(HgHome03Icon, "HomeSimple");
export const Industry = makeIcon(HgFactory01Icon, "Industry");
export const Leaf = makeIcon(HgLeaf01Icon, "Leaf");
export const MagicWand = makeIcon(HgMagicWand01Icon, "MagicWand");
export const Package = makeIcon(HgPackageIcon, "Package");
export const Packages = makeIcon(HgPackageMovingIcon, "Packages");
export const Palette = makeIcon(HgPaintBoardIcon, "Palette");
export const PhoneIncome = makeIcon(HgCallIncoming01Icon, "PhoneIncome");
export const PiggyBank = makeIcon(HgPiggyBankIcon, "PiggyBank");
export const Rings = makeIcon(HgDiamondIcon, "Rings");
export const Ruler = makeIcon(HgRulerIcon, "Ruler");
export const Sofa = makeIcon(HgSofa01Icon, "Sofa");
export const Tools = makeIcon(HgToolsIcon, "Tools");
export const Truck = makeIcon(HgTruckIcon, "Truck");
export const Wash = makeIcon(HgWashingMachineIcon, "Wash");
export const Wrench = makeIcon(HgWrench01Icon, "Wrench");
export const Plus = makeIcon(HgAdd01Icon, "Plus");
export const PlusCircle = makeIcon(HgAddCircleIcon, "PlusCircle");
export const Refresh = makeIcon(HgRefreshIcon, "Refresh");
export const Search = makeIcon(HgSearch01Icon, "Search");
export const Send = makeIcon(HgSentIcon, "Send");
export const Settings = makeIcon(HgSettings01Icon, "Settings");
export const ShareIos = makeIcon(HgShare08Icon, "ShareIos");
export const Shield = makeIcon(HgShield01Icon, "Shield");
export const ShieldCheck = makeIcon(HgSecurityCheckIcon, "ShieldCheck");
export const Shop = makeIcon(HgStore01Icon, "Shop");
export const ShoppingBag = makeIcon(HgShoppingBag01Icon, "ShoppingBag");
export const Sparks = makeIcon(HgSparklesIcon, "Sparks");
export const Star = makeIcon(HgStarIcon, "Star");
export const StatsReport = makeIcon(HgAnalytics01Icon, "StatsReport");
export const SubmitDocument = makeIcon(HgFileValidationIcon, "SubmitDocument");
export const Suitcase = makeIcon(HgBriefcase01Icon, "Suitcase");
export const TaskList = makeIcon(HgTaskDone01Icon, "TaskList");
export const Train = makeIcon(HgTrain01Icon, "Train");
export const Trash = makeIcon(HgDelete02Icon, "Trash");
export const User = makeIcon(HgUserIcon, "User");
export const ViewGrid = makeIcon(HgGridViewIcon, "ViewGrid");
export const WifiOff = makeIcon(HgWifiOff01Icon, "WifiOff");
export const Xmark = makeIcon(HgCancel01Icon, "Xmark");

// Legacy (Lucide-style) names kept so existing imports keep working
export const ArrowRightIcon = ArrowRight;
export const BarChart3 = StatsReport;
export const Bath = Bathroom;
export const BedDouble = BedReady;
export const Briefcase = Suitcase;
export const BriefcaseIcon = Suitcase;
export const Building2 = Building;
export const Building2Icon = Building;
export const CheckIcon = Check;
export const CheckCircle2 = CheckCircle;
export const CheckCircle2Icon = CheckCircle;
export const ChevronDown = NavArrowDown;
export const ChevronLeft = NavArrowLeft;
export const ChevronLeftIcon = NavArrowLeft;
export const ChevronRight = NavArrowRight;
export const ChevronRightIcon = NavArrowRight;
export const ChevronUp = NavArrowUp;
export const ClipboardList = TaskList;
export const EyeOff = EyeClosed;
export const FileCheck = SubmitDocument;
export const FileText = Page;
export const Grid = ViewGrid;
export const HomeIcon = Home;
export const Inbox = MailIn;
export const Info = InfoCircle;
export const KeyRound = Key;
export const LayoutDashboard = Dashboard;
export const Maximize2 = Maximize;
export const MessageSquare = ChatBubble;
export const MapPinIcon = MapPin;
export const Pencil = EditPencil;
export const PhoneCall = PhoneIncome;
export const PhoneCallIcon = PhoneIncome;
export const RefreshCw = Refresh;
export const RefreshCwIcon = Refresh;
export const SearchX = PageSearch;
export const Share2 = ShareIos;
export const ShieldCheckIcon = ShieldCheck;
export const Sliders = ControlSlider;
export const SlidersHorizontal = ControlSlider;
export const Sparkles = Sparks;
export const SparklesIcon = Sparks;
export const Store = Shop;
export const Trash2 = Trash;
export const TrendingUp = GraphUp;
export const TrendingUpIcon = GraphUp;
export const UserIcon = User;
export const Users = Group;
export const WifiOffIcon = WifiOff;
export const X = Xmark;
export const Zap = Flash;
