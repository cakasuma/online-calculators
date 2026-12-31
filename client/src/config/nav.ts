import type { TranslationKey } from "@/lib/i18n";
import {
  ArrowLeftRight,
  Banknote,
  CalendarClock,
  Calculator,
  Car,
  Coins,
  FileText,
  FlaskConical,
  Gift,
  HeartPulse,
  Landmark,
  PiggyBank,
  Receipt,
  Scale,
  Star,
  Target,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; labelKey: TranslationKey; icon: LucideIcon };
export type NavGroup = { labelKey: TranslationKey; items: NavItem[] };

// Single source of truth for the calculator navigation. Drives the desktop
// top-nav dropdowns, the mobile slide-in drawer, AND the footer columns, so
// these surfaces stay in sync — add a calculator here and it shows everywhere.
export const NAV_GROUPS: NavGroup[] = [
  {
    labelKey: "nav.groupTakeHome",
    items: [
      { href: "/salary", labelKey: "nav.salary", icon: Wallet },
      { href: "/bonus", labelKey: "nav.bonus", icon: Gift },
      { href: "/income-tax", labelKey: "nav.tax", icon: Receipt },
      { href: "/epf-retirement", labelKey: "nav.epf", icon: PiggyBank },
      { href: "/year-end-tax-relief", labelKey: "nav.yearend", icon: CalendarClock },
    ],
  },
  {
    labelKey: "nav.groupLoans",
    items: [
      { href: "/housing-loan", labelKey: "nav.housing", icon: Landmark },
      { href: "/car-loan", labelKey: "nav.carloan", icon: Car },
      { href: "/fixed-deposit", labelKey: "nav.fd", icon: Banknote },
      { href: "/asb-dividend", labelKey: "nav.asb", icon: Coins },
      { href: "/savings-goal", labelKey: "nav.savings", icon: Target },
    ],
  },
  {
    labelKey: "nav.groupIslamic",
    items: [
      { href: "/faraid", labelKey: "nav.faraid", icon: Scale },
      { href: "/zakat-pendapatan", labelKey: "nav.zakatincome", icon: Star },
      { href: "/zakat", labelKey: "nav.zakat", icon: Star },
      { href: "/wasiat", labelKey: "nav.wasiat", icon: FileText },
    ],
  },
  {
    labelKey: "nav.groupMore",
    items: [
      { href: "/normal", labelKey: "nav.basic", icon: Calculator },
      { href: "/scientific", labelKey: "nav.scientific", icon: FlaskConical },
      { href: "/bmi", labelKey: "nav.bmi", icon: HeartPulse },
      { href: "/currency-converter", labelKey: "nav.currency", icon: ArrowLeftRight },
    ],
  },
];
