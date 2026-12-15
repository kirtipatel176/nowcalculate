"use client";

import { useEffect, useState } from "react";
import { CalculatorCard } from "@/components/shared/calculator-card";
import { SecondaryButton } from "@/components/shared/buttons";
import { EmptyState } from "@/components/shared/empty-state";
import { CALCULATORS } from "@/data/calculators";
import { clearRecentCalculatorIds, getRecentCalculatorIds } from "@/lib/storage/browser-storage";
import {
  getCalculatorHref,
  getCardDescription,
  getPublishedCalculators,
} from "@/lib/validation/registry";

export function RecentCalculatorsView() {
  const [recentIds, setRecentIds] = useState<string[] | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setRecentIds(getRecentCalculatorIds());
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  if (recentIds === null) {
    return (
      <p className="text-[14px] text-[var(--color-text-secondary)]">
        Loading recently used calculators...
      </p>
    );
  }

  const publishedById = new Map(
    getPublishedCalculators(CALCULATORS).map((calc) => [calc.id, calc])
  );
  const recentItems = recentIds
    .map((id) => publishedById.get(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  if (recentItems.length === 0) {
    return (
      <EmptyState
        title="No recently used calculators"
        description="Calculators and converters you visit will appear here automatically."
      />
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <SecondaryButton
          onClick={() => {
            clearRecentCalculatorIds();
            setRecentIds([]);
          }}
        >
          Clear History
        </SecondaryButton>
      </div>
      <div className="sc-card-grid">
        {recentItems.map((calc) => (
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
  );
}
