"use client";

import { useEffect, useState } from "react";
import { CalculatorCard } from "@/components/shared/calculator-card";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { CALCULATORS } from "@/data/calculators";
import { clearRecentCalculatorIds, getRecentCalculatorIds } from "@/lib/storage/browser-storage";
import {
  getCalculatorHref,
  getCardDescription,
  getPublishedCalculators,
} from "@/lib/validation/registry";
import type { CalculatorDefinition } from "@/types/calculator";

interface RecentlyUsedSectionProps {
  calculators?: readonly CalculatorDefinition[];
}

export function RecentlyUsedSection({ calculators = CALCULATORS }: RecentlyUsedSectionProps) {
  const [recentIds, setRecentIds] = useState<string[] | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setRecentIds(getRecentCalculatorIds());
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  if (!recentIds || recentIds.length === 0) {
    return null;
  }

  const publishedById = new Map(
    getPublishedCalculators(calculators).map((calc) => [calc.id, calc])
  );

  const recentCalculators: CalculatorDefinition[] = [];
  const seen = new Set<string>();
  for (const id of recentIds) {
    const calc = publishedById.get(id);
    if (calc && !seen.has(calc.id)) {
      seen.add(calc.id);
      recentCalculators.push(calc);
    }
  }

  if (recentCalculators.length === 0) {
    return null;
  }

  function handleClear() {
    clearRecentCalculatorIds();
    setRecentIds([]);
  }

  return (
    <section aria-labelledby="recently-used-heading" className="py-4 md:py-5">
      <Container>
        <div className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <SectionHeading
              id="recently-used-heading"
              title="Recently used"
              description="Quickly return to calculators you opened in this browser."
            />
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex min-h-[44px] items-center rounded-[8px] px-3 text-[14px] font-medium text-[var(--color-text-secondary)] transition-colors duration-150 hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)]"
            >
              Clear history
            </button>
          </div>

          <div className="sc-card-grid">
            {recentCalculators.slice(0, 6).map((calc) => (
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
