import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ToolIconId } from "@/config/icons";
import { ToolIcon } from "@/components/shared/tool-icon";
import { cn } from "@/lib/utils";

interface CalculatorCardProps {
  href: string;
  title: string;
  description?: string;
  icon: ToolIconId;
  iconColor?: string;
  showIndicator?: boolean;
  compact?: boolean;
  hideDescriptionOnMobile?: boolean;
  className?: string;
  onClick?: () => void;
}

export function CalculatorCard({
  href,
  title,
  description,
  icon,
  iconColor,
  showIndicator = false,
  compact = true,
  hideDescriptionOnMobile = true,
  className,
  onClick,
}: CalculatorCardProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "group flex min-h-[56px] items-center gap-2.5 rounded-[7px] border border-[var(--color-border)] bg-[var(--color-surface)] p-2 transition-colors duration-150 hover:border-[var(--color-primary)] md:min-h-[66px] md:items-start md:rounded-[8px] md:p-2.5",
        className
      )}
    >
      <ToolIcon icon={icon} color={iconColor} compact={compact} />
      <span className="min-w-0 flex-1 space-y-0.5">
        <span className="flex items-center justify-between gap-1.5 md:items-start">
          <span className="block break-words text-[13px] font-semibold leading-[1.3] text-[var(--color-text-primary)] transition-colors duration-150 group-hover:text-[var(--color-primary)] md:text-[14px]">
            {title}
          </span>
          {showIndicator ? (
            <ChevronRight
              size={15}
              strokeWidth={2}
              aria-hidden="true"
              className="shrink-0 text-[var(--color-text-muted)] transition-colors duration-150 group-hover:text-[var(--color-primary)] md:mt-0.5"
            />
          ) : null}
        </span>
        {description ? (
          <span
            className={cn(
              "break-words text-[12px] leading-[1.35] text-[var(--color-text-secondary)] md:line-clamp-1 md:text-[12.5px]",
              hideDescriptionOnMobile ? "hidden md:block" : "block"
            )}
          >
            {description}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
