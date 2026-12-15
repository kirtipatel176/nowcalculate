import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getToolIconEntry } from "@/config/icons";
import { getPublishedDiscoverLinks, QUICK_ACCESS_CALCULATOR_IDS } from "@/config/navigation";
import { CALCULATORS } from "@/data/calculators";
import { getCalculatorHref, getPublishedCalculators } from "@/lib/validation/registry";
import type { CalculatorDefinition } from "@/types/calculator";

interface CalculatorMenuProps {
  onNavigate?: () => void;
  calculators?: readonly CalculatorDefinition[];
}

export function CalculatorMenu({ onNavigate, calculators = CALCULATORS }: CalculatorMenuProps) {
  const discoverLinks = getPublishedDiscoverLinks();
  const publishedCalculators = getPublishedCalculators(calculators);
  const quickAccess = publishedCalculators.filter((calc) =>
    QUICK_ACCESS_CALCULATOR_IDS.includes(calc.id)
  );

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <div className="space-y-2.5">
        <p className="text-[13px] font-semibold text-[var(--color-text-secondary)]">
          Discover Calculators
        </p>
        {discoverLinks.length > 0 ? (
          <ul className="space-y-1">
            {discoverLinks.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  className="flex min-h-[44px] items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 text-[14px] font-medium text-[var(--color-text-primary)] transition-colors duration-150 hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)]"
                >
                  <span>{item.label}</span>
                  <ChevronRight
                    size={16}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="text-[var(--color-text-secondary)]"
                  />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3 text-[13px] text-[var(--color-text-secondary)]">
            Directory routes (Popular, Saved, Recently Used, and A–Z) will appear here as calculator
            pages are published.
          </p>
        )}
      </div>

      <div className="space-y-2.5">
        <p className="text-[13px] font-semibold text-[var(--color-text-secondary)]">Quick Access</p>
        {quickAccess.length > 0 ? (
          <ul className="space-y-1">
            {quickAccess.map((calc) => {
              const iconEntry = getToolIconEntry(calc.icon);
              const IconComponent = iconEntry.icon;
              return (
                <li key={calc.id}>
                  <Link
                    href={getCalculatorHref(calc)}
                    onClick={onNavigate}
                    className="flex min-h-[44px] items-center gap-3 rounded-[8px] px-2.5 py-1.5 text-[14px] font-medium text-[var(--color-text-primary)] transition-colors duration-150 hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)]"
                  >
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: calc.iconColor }}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-white"
                    >
                      <IconComponent size={16} strokeWidth={2} />
                    </span>
                    <span className="truncate">{calc.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3 text-[13px] text-[var(--color-text-secondary)]">
            Published quick-access calculators will appear here once their calculation engines are
            released.
          </p>
        )}
      </div>
    </div>
  );
}
