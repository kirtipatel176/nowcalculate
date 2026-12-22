"use client";

import { useState } from "react";
import Link from "next/link";
import { CalculatorCard } from "@/components/shared/calculator-card";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { CALCULATORS } from "@/data/calculators";
import {
  getCalculatorHref,
  getCardDescription,
  getPopularPublishedCalculators,
  getPublishedCalculators,
} from "@/lib/validation/registry";
import { cn } from "@/lib/utils";
import type { CalculatorDefinition } from "@/types/calculator";

type PopularTabId =
  "all" | "finance" | "math" | "health" | "investment" | "education" | "everyday" | "converters";

const FILTER_TABS: readonly { id: PopularTabId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "finance", label: "Finance" },
  { id: "math", label: "Math" },
  { id: "health", label: "Health" },
  { id: "investment", label: "Investment" },
  { id: "education", label: "Education" },
  { id: "everyday", label: "Everyday" },
  { id: "converters", label: "Converters" },
];

function matchesPopularTab(calc: CalculatorDefinition, tab: PopularTabId): boolean {
  if (tab === "all") return true;
  if (tab === "finance")
    return calc.category === "finance" || calc.category === "tax" || calc.filterGroup === "finance";
  if (tab === "math")
    return (
      calc.category === "mathematics" ||
      calc.category === "statistics" ||
      calc.filterGroup === "math"
    );
  if (tab === "health")
    return (
      calc.category === "health" || calc.category === "fitness" || calc.filterGroup === "health"
    );
  if (tab === "investment") return calc.category === "investment";
  if (tab === "education") return calc.category === "education";
  if (tab === "converters") return calc.category === "unit-conversion";
  return (
    calc.category === "everyday" ||
    calc.category === "basic-calculator" ||
    calc.category === "date-and-time" ||
    calc.category === "shopping" ||
    calc.filterGroup === "everyday"
  );
}

interface PopularCalculatorsProps {
  calculators?: readonly CalculatorDefinition[];
}

export function PopularCalculators({ calculators = CALCULATORS }: PopularCalculatorsProps) {
  const [activeFilter, setActiveFilter] = useState<PopularTabId>("all");
  const popular = getPopularPublishedCalculators(calculators);

  const additions = getPublishedCalculators(calculators).filter(
    (calc) => calc.isNew && !calc.popular
  );
  const byCategory = [...popular, ...additions];

  if (byCategory.length === 0) {
    return null;
  }

  const visibleTabs = FILTER_TABS.filter(
    (tab) => tab.id === "all" || byCategory.some((calc) => matchesPopularTab(calc, tab.id))
  );

  const filtered =
    activeFilter === "all"
      ? (popular.length ? popular : additions).slice(0, 15)
      : byCategory.filter((calc) => matchesPopularTab(calc, activeFilter));

  return (
    <section aria-labelledby="popular-calculators-heading" className="py-4 md:py-5">
      <Container>
        <div className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <SectionHeading
              id="popular-calculators-heading"
              title="Popular calculators"
              description="Quick access to commonly used tools."
            />
            <Link
              href="/calculators"
              className="inline-flex min-h-[44px] items-center rounded-[8px] px-2 text-[13.5px] font-medium text-[var(--color-primary)] hover:underline"
            >
              View All Calculators
            </Link>
          </div>

          <div
            role="tablist"
            aria-label="Filter popular calculators"
            className="flex items-center gap-1 overflow-x-auto border-b border-[var(--color-border)]"
          >
            {visibleTabs.map((tab) => {
              const isSelected = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(tab.id)}
                  className={cn(
                    "min-h-[44px] shrink-0 whitespace-nowrap border-b-2 px-3 text-[13.5px] font-medium transition-colors duration-150",
                    isSelected
                      ? "border-[var(--color-primary)] text-[var(--color-primary)]"
                      : "border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="sc-card-grid">
            {filtered.map((calc) => (
              <CalculatorCard
                key={calc.id}
                href={getCalculatorHref(calc)}
                title={calc.name}
                description={getCardDescription(calc)}
                icon={calc.icon}
                iconColor={calc.iconColor}
              />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
