"use client";

import type { SearchableCalculator } from "@/lib/search/search-index";
import { SearchResultItem } from "@/components/search/search-result-item";

interface SearchResultsProps {
  query: string;
  results: readonly SearchableCalculator[];
  selectedIndex: number;
  isSearching: boolean;
  hasPublishedCalculators: boolean;
  onSelect: (item: SearchableCalculator) => void;
  onHoverIndex: (index: number) => void;
}

export function SearchResults({
  query,
  results,
  selectedIndex,
  isSearching,
  hasPublishedCalculators,
  onSelect,
  onHoverIndex,
}: SearchResultsProps) {
  const trimmedQuery = query.trim();

  if (isSearching) {
    return (
      <div className="p-6 text-center text-[14px] text-[var(--color-text-secondary)]">
        Searching calculators...
      </div>
    );
  }

  if (results.length === 0) {
    if (!hasPublishedCalculators) {
      return (
        <div className="p-6 text-center">
          <p className="text-[15px] font-medium text-[var(--color-text-primary)]">
            No published calculators available yet
          </p>
          <p className="mt-1 text-[13px] text-[var(--color-text-secondary)]">
            Calculators will appear here as they are published in upcoming phases.
          </p>
        </div>
      );
    }

    return (
      <div className="p-6 text-center">
        <p className="text-[15px] font-medium text-[var(--color-text-primary)]">
          No calculators found for &ldquo;{trimmedQuery}&rdquo;
        </p>
        <p className="mt-1 text-[13px] text-[var(--color-text-secondary)]">
          Try a different keyword, abbreviation (such as EMI or BMI), or unit name.
        </p>
      </div>
    );
  }

  const headingText = trimmedQuery ? "Matching Calculators" : "Suggested Calculators";

  return (
    <div className="max-h-[60vh] overflow-y-auto p-2">
      <p className="px-3 py-1.5 text-[12px] font-medium text-[var(--color-text-secondary)]">
        {headingText}
      </p>
      <ul
        id="universal-search-results"
        role="listbox"
        aria-label={headingText}
        className="space-y-1"
      >
        {results.map((item, index) => (
          <SearchResultItem
            key={item.id}
            item={item}
            isSelected={index === selectedIndex}
            onSelect={onSelect}
            onHover={() => onHoverIndex(index)}
          />
        ))}
      </ul>
    </div>
  );
}
