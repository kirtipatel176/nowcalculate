import { SITE_CONFIG } from "@/config/site";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "full" | "compact";
  tone?: "light" | "dark" | "monochrome";
  className?: string;
}

export function BrandLogo({ variant = "full", tone = "light", className }: BrandLogoProps) {
  const containerFill = tone === "monochrome" ? "#20212B" : "#2563EB";
  const prefixClass =
    tone === "dark"
      ? "text-white"
      : tone === "monochrome"
        ? "text-[#20212B]"
        : "text-[var(--color-text-primary)]";
  const accentClass =
    tone === "dark"
      ? "text-[#60A5FA]"
      : tone === "monochrome"
        ? "text-[#20212B]"
        : "text-[var(--color-primary)]";

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 40 40"
        width={variant === "compact" ? 32 : 36}
        height={variant === "compact" ? 32 : 36}
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="40" height="40" rx="9" fill={containerFill} />
        <rect x="7.5" y="7.5" width="10.5" height="10.5" rx="2.8" fill="#FFFFFF" />
        <rect x="22" y="7.5" width="10.5" height="10.5" rx="2.8" fill="#FFFFFF" />
        <rect x="7.5" y="22" width="10.5" height="10.5" rx="2.8" fill="#FFFFFF" />
        <rect x="22" y="25.75" width="10.5" height="3" rx="1.5" fill="#FFFFFF" />
        <rect x="25.75" y="22" width="3" height="10.5" rx="1.5" fill="#FFFFFF" />
      </svg>
      {variant === "full" ? (
        <span className="text-[20px] font-bold leading-none tracking-[-0.8px] sm:text-[22px]">
          <span className={prefixClass}>500</span>
          <span className={accentClass}>tools</span>
        </span>
      ) : (
        <span className="sr-only">{SITE_CONFIG.name}</span>
      )}
    </span>
  );
}
