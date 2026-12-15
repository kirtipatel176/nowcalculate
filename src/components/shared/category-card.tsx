import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ToolIconId } from "@/config/icons";
import { ToolIcon } from "@/components/shared/tool-icon";
import { cn } from "@/lib/utils";

interface CategoryCardProps {
  href: string;
  title: string;
  description?: string;
  icon: ToolIconId;
  iconColor?: string;
  toolCountLabel?: string;
  className?: string;
}

export function CategoryCard({
  href,
  title,
  description,
  icon,
  iconColor,
  toolCountLabel,
  className,
}: CategoryCardProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex min-h-[58px] items-center gap-2.5 rounded-[7px] border border-[var(--color-border)] bg-[var(--color-surface)] p-2 transition-colors duration-150 hover:border-[var(--color-primary)] md:min-h-[68px] md:items-start md:rounded-[8px] md:p-2.5",
        className
      )}
    >
      <ToolIcon icon={icon} color={iconColor} compact />
      <span className="min-w-0 flex-1 space-y-0.5">
        <span className="flex items-center justify-between gap-1.5 md:items-start">
          <span className="block break-words text-[13px] font-semibold leading-[1.3] text-[var(--color-text-primary)] transition-colors duration-150 group-hover:text-[var(--color-primary)] md:text-[14px]">
            {title}
          </span>
          <ChevronRight
            size={15}
            strokeWidth={2}
            aria-hidden="true"
            className="shrink-0 text-[var(--color-text-muted)] transition-colors duration-150 group-hover:text-[var(--color-primary)] md:mt-0.5"
          />
        </span>
        {description ? (
          <span className="hidden break-words text-[12px] leading-[1.35] text-[var(--color-text-secondary)] md:line-clamp-1">
            {description}
          </span>
        ) : null}
        {toolCountLabel ? (
          <span className="block text-[11.5px] font-medium text-[var(--color-text-muted)] tabular-nums md:text-[12px]">
            {toolCountLabel}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
