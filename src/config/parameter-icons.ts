import { createElement } from "react";
import {
  Banknote,
  BookOpen,
  Calculator,
  CalendarDays,
  ChartNoAxesCombined,
  CircleHelp,
  CirclePlus,
  Coins,
  FileText,
  Info,
  LayoutGrid,
  ListChecks,
  Percent,
  Receipt,
  Repeat,
  Settings2,
  Sigma,
  Target,
  TrendingUp,
  TriangleAlert,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type ParameterIconId =
  | "loanAmount"
  | "startingInvestment"
  | "regularInvestment"
  | "interestRate"
  | "annualReturn"
  | "duration"
  | "repaymentFrequency"
  | "interestAdded"
  | "processingFee"
  | "extraPayment"
  | "inflation"
  | "savingsGoal"
  | "currency"
  | "advancedOptions";

export interface IconStyleEntry {
  icon: LucideIcon;
  color: string;
}

export const PARAMETER_ICON_MAP: Record<ParameterIconId, IconStyleEntry> = {
  loanAmount: { icon: Wallet, color: "#2563EB" },
  startingInvestment: { icon: Wallet, color: "#15803D" },
  regularInvestment: { icon: Banknote, color: "#15803D" },
  interestRate: { icon: Percent, color: "#EA580C" },
  annualReturn: { icon: TrendingUp, color: "#15803D" },
  duration: { icon: CalendarDays, color: "#7C3AED" },
  repaymentFrequency: { icon: Repeat, color: "#0E7490" },
  interestAdded: { icon: Repeat, color: "#0E7490" },
  processingFee: { icon: Receipt, color: "#DC2626" },
  extraPayment: { icon: CirclePlus, color: "#2563EB" },
  inflation: { icon: ChartNoAxesCombined, color: "#B45309" },
  savingsGoal: { icon: Target, color: "#4F46E5" },
  currency: { icon: Coins, color: "#626575" },
  advancedOptions: { icon: Settings2, color: "#626575" },
};

export type EducationSectionIconId =
  | "about"
  | "howToUse"
  | "formula"
  | "workedExample"
  | "understandingResults"
  | "importantAssumptions"
  | "commonMistakes"
  | "faq"
  | "relatedCalculators"
  | "references";

export const EDUCATION_SECTION_ICON_MAP: Record<EducationSectionIconId, IconStyleEntry> = {
  about: { icon: BookOpen, color: "#2563EB" },
  howToUse: { icon: ListChecks, color: "#0E7490" },
  formula: { icon: Sigma, color: "#7C3AED" },
  workedExample: { icon: Calculator, color: "#15803D" },
  understandingResults: { icon: ChartNoAxesCombined, color: "#4F46E5" },
  importantAssumptions: { icon: Info, color: "#2563EB" },
  commonMistakes: { icon: TriangleAlert, color: "#B45309" },
  faq: { icon: CircleHelp, color: "#EA580C" },
  relatedCalculators: { icon: LayoutGrid, color: "#DB2777" },
  references: { icon: FileText, color: "#475569" },
};

export function ParameterIcon({ id, size = 17 }: { id: ParameterIconId; size?: number }) {
  const entry = PARAMETER_ICON_MAP[id];
  return createElement(entry.icon, {
    size,
    strokeWidth: 2,
    style: { color: entry.color },
    "aria-hidden": true,
    className: "shrink-0",
  });
}

export function EducationSectionIcon({
  id,
  size = 18,
}: {
  id: EducationSectionIconId;
  size?: number;
}) {
  const entry = EDUCATION_SECTION_ICON_MAP[id];
  return createElement(entry.icon, {
    size,
    strokeWidth: 2,
    style: { color: entry.color },
    "aria-hidden": true,
    className: "shrink-0",
  });
}
