import type { LucideIcon } from "lucide-react";
import { ToolIcon } from "@/components/shared/tool-icon";
import type { ToolIconId } from "@/config/icons";

export type WorkspaceBadgeTone = "primary" | "positive" | "negative" | "warning" | "indigo";

const BADGE_TONE_STYLES: Record<
  WorkspaceBadgeTone,
  { backgroundColor: string; color: string; borderColor: string }
> = {
  primary: {
    backgroundColor: "var(--color-selected-bg)",
    color: "var(--color-primary)",
    borderColor: "#BFDBFE",
  },
  positive: {
    backgroundColor: "#DCFCE7",
    color: "var(--color-success)",
    borderColor: "#BBF7D0",
  },
  negative: {
    backgroundColor: "var(--color-error-bg)",
    color: "var(--color-error)",
    borderColor: "#FECACA",
  },
  warning: {
    backgroundColor: "#FEF3C7",
    color: "var(--color-warning)",
    borderColor: "#FDE68A",
  },
  indigo: {
    backgroundColor: "#EEF2FF",
    color: "#4F46E5",
    borderColor: "#C7D2FE",
  },
};

interface WorkspaceHeaderProps {
  icon: ToolIconId;
  iconColor: string;
  title: string;
  subtitle: string;
  badge?: {
    label: string;
    tone: WorkspaceBadgeTone;
    Icon?: LucideIcon;
  };
}

export function WorkspaceHeader({ icon, iconColor, title, subtitle, badge }: WorkspaceHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] px-3 py-2">
      <div className="flex items-center gap-2.5">
        <ToolIcon icon={icon} color={iconColor} compact />
        <div>
          <p className="text-[13px] font-semibold leading-tight text-[var(--color-text-primary)]">
            {title}
          </p>
          <p className="text-[12px] text-[var(--color-text-secondary)]">{subtitle}</p>
        </div>
      </div>

      {badge ? (
        <span
          style={BADGE_TONE_STYLES[badge.tone]}
          className="inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1 text-[12px] font-semibold"
        >
          {badge.Icon ? <badge.Icon size={14} strokeWidth={2} aria-hidden="true" /> : null}
          <span>{badge.label}</span>
        </span>
      ) : null}
    </div>
  );
}
