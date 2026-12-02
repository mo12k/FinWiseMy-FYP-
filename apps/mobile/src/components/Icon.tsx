import React from 'react';
import {
  AlertCircle, AlertTriangle, ArrowDownLeft, ArrowLeft, ArrowLeftRight, ArrowUpRight, Banknote, Bell, Briefcase, CarFront, ChartPie, Check, CheckCircle2, ChevronRight, CircleUserRound, Coffee, Copy, CreditCard, Eye, EyeOff, FileText, Flashlight, House, Image, Inbox,
  Info, KeyRound, Landmark, Lock, LockKeyhole, LogOut, Mail, Paperclip, Pencil, PiggyBank, Phone, Plus, PlusCircle, QrCode, ScanLine, Search, Send, Share2, ShoppingBag, Settings2, Shield, ShieldCheck, Store, User, UserRound, Wallet, XCircle,
} from 'lucide-react-native';
import {colors} from '../theme/tokens';

/**
 * The only file that imports the icon library (lucide-react-native).
 * Screens use names, e.g. <Icon name="mail" />, so the library can be swapped later.
 */
const icons = {
  alert: AlertCircle,
  warning: AlertTriangle,
  back: ArrowLeft,
  briefcase: Briefcase,
  check: Check,
  success: CheckCircle2,
  chevronRight: ChevronRight,
  eye: Eye,
  eyeOff: EyeOff,
  info: Info,
  key: KeyRound,
  lock: Lock,
  logout: LogOut,
  mail: Mail,
  phone: Phone,
  shield: ShieldCheck,
  store: Store,
  user: User,
  wallet: Wallet,
  error: XCircle,
  inbox: Inbox,
  edit: Pencil,
  swap: ArrowLeftRight,
  income: Banknote,
  document: FileText,
  receipt: FileText,
  attachment: Paperclip,
  home: House,
  budget: ChartPie,
  savings: PiggyBank,
  settings: Settings2,
  profile: UserRound,
  notifications: Bell,
  privacy: Shield,
  pin: LockKeyhole,
  scan: ScanLine,
  send: Send,
  receive: ArrowDownLeft,
  add: Plus,
  inflow: ArrowDownLeft,
  outflow: ArrowUpRight,
  qrCode: QrCode,
  plusCircle: PlusCircle,
  copy: Copy,
  flashlight: Flashlight,
  gallery: Image,
  share: Share2,
  search: Search,
  bank: Landmark,
  card: CreditCard,
  contact: CircleUserRound,
  food: Coffee,
  transport: CarFront,
  shopping: ShoppingBag,
} as const;

export type IconName = keyof typeof icons;

export function Icon({name, size = 20, color = colors.text, strokeWidth = 2}: {name: IconName; size?: number; color?: string; strokeWidth?: number}) {
  const Component = icons[name];
  return <Component size={size} color={color} strokeWidth={strokeWidth} accessibilityElementsHidden importantForAccessibility="no" />;
}
