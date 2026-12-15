import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface NavigationLinkProps {
  href: string;
  label: string;
  icon?: ReactNode;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}

export function NavigationLink({
  href,
  label,
  icon,
  active = false,
  onClick,
  className,
}: NavigationLinkProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex min-h-[44px] items-center gap-2 rounded-[8px] px-3 text-[15px] font-medium transition-colors duration-150 hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)]",
        active ? "text-[var(--color-primary)]" : "text-[var(--color-text-primary)]",
        className
      )}
    >
      {icon}
      <span>{label}</span>
    </Link>
  );
}
