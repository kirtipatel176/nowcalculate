import {
  Accessibility,
  BookOpen,
  Bug,
  CircleHelp,
  CirclePlus,
  Cookie,
  FileCheck,
  FileQuestion,
  FileText,
  HeartPulse,
  Info,
  Landmark,
  Mail,
  Megaphone,
  Network,
  ShieldCheck,
  Sigma,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import type { LegalIconName } from "@/config/legal-navigation";

const ICON_MAP: Record<LegalIconName, LucideIcon> = {
  Info,
  Mail,
  ShieldCheck,
  FileText,
  TriangleAlert,
  Cookie,
  BookOpen,
  Sigma,
  FileCheck,
  Accessibility,
  Megaphone,
  Landmark,
  HeartPulse,
  Network,
  CirclePlus,
  Bug,
  CircleHelp,
  FileQuestion,
};

export function LegalPageIcon({
  icon,
  color,
  size = 34,
}: {
  icon: LegalIconName;
  color: string;
  size?: number;
}) {
  const Icon = ICON_MAP[icon];
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-[8px] text-white"
      style={{ width: size, height: size, backgroundColor: color }}
      aria-hidden="true"
    >
      <Icon size={Math.round(size * 0.54)} strokeWidth={2} />
    </span>
  );
}
