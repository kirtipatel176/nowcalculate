"use client";

import { useEffect, useState } from "react";
import { CalculatorCard } from "@/components/shared/calculator-card";
import { EmptyState } from "@/components/shared/empty-state";
import { CALCULATORS } from "@/data/calculators";
import {
  getFavoriteCalculatorIds,
  toggleFavoriteCalculatorId,
} from "@/lib/storage/browser-storage";
import {
  getCalculatorHref,
  getCardDescription,
  getPublishedCalculators,
} from "@/lib/validation/registry";

export function SavedCalculatorsView() {
  const [favoriteIds, setFavoriteIds] = useState<string[] | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setFavoriteIds(getFavoriteCalculatorIds());
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  if (favoriteIds === null) {
    return (
      <p className="text-[14px] text-[var(--color-text-secondary)]">Loading saved calculators...</p>
    );
  }

  const publishedById = new Map(
    getPublishedCalculators(CALCULATORS).map((calc) => [calc.id, calc])
  );
  const savedItems = favoriteIds
    .map((id) => publishedById.get(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  if (savedItems.length === 0) {
    return (
      <EmptyState
        title="No saved calculators yet"
        description="Open any calculator or converter and click Save to bookmark it locally in this browser."
      />
    );
  }

  return (
    <div className="sc-card-grid">
      {savedItems.map((calc) => (
        <div key={calc.id} className="flex flex-col gap-2">
          <CalculatorCard
            href={getCalculatorHref(calc)}
            title={calc.name}
            description={getCardDescription(calc)}
            icon={calc.icon}
            iconColor={calc.iconColor}
          />
          <button
            type="button"
            onClick={() => setFavoriteIds(toggleFavoriteCalculatorId(calc.id))}
            className="inline-flex min-h-[44px] self-start items-center rounded-[8px] px-2 text-[13px] font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-error)]"
          >
            Remove {calc.name}
          </button>
        </div>
      ))}
    </div>
  );
}
