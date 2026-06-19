import {
  LayoutDashboard,
  Users,
  GraduationCap,
  FileText,
  Calendar,
  ClipboardCheck,
  CreditCard,
  Settings,
  IndianRupee,
  Receipt,
  BarChart3,
  Wallet,
  Smartphone,
  Library,
  Tag,
  Bell,
  Building2,
  Sparkles,
  Bot,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";

export const NAV_LINKS = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/members", label: "Members", icon: Users },
  { path: "/trainers", label: "Trainers", icon: GraduationCap },
  { path: "/membership-plans", label: "Plans", icon: FileText },
  { path: "/classes", label: "Classes", icon: Calendar },
  { path: "/attendance", label: "Attendance", icon: ClipboardCheck },
  { path: "/member-memberships", label: "Memberships", icon: CreditCard },
  { path: "/payments", label: "Payments", icon: IndianRupee },
  { path: "/invoices", label: "Invoices", icon: Receipt },
  { path: "/billing", label: "Billing", icon: Wallet },
  { path: "/reports", label: "Reports", icon: BarChart3 },
  { path: "/settings", label: "Settings", icon: Settings },
];

export const AI_LINKS = [
  { path: "/ai/diet", label: "AI Diet Planner", icon: Sparkles },
  { path: "/ai/chat", label: "AI Fitness Chat", icon: Bot },
  { path: "/ai/progress", label: "AI Progress", icon: TrendingUp },
];

export const MANAGEMENT_LINKS = [
  { path: "/exercises", label: "Exercises", icon: Library },
  { path: "/coupons", label: "Coupons", icon: Tag },
  { path: "/notifications", label: "Notifications", icon: Bell },
  { path: "/gym-settings", label: "Gym Settings", icon: Building2 },
  { path: "/market-analysis", label: "Market Analysis", icon: BarChart3 },
];

export const GENDER_OPTIONS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

export const MEMBERSHIP_STATUSES = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "expired", label: "Expired" },
  { value: "cancelled", label: "Cancelled" },
];

export const TABLE_ITEMS_PER_PAGE = 10;

export const ADDITIONAL_LINKS = [
  { path: "/payments/upi", label: "UPI Payment", icon: Smartphone },
  { path: "/payments/verify", label: "Payment Verification", icon: ShieldCheck },
];
