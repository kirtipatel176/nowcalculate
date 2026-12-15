import Link from "next/link";
import type { SearchableCalculator } from "@/lib/search/search-index";

interface SearchEmptyStateProps {
  query: string;
  hasPublishedCalculators: boolean;
  suggestions: readonly SearchableCalculator[];
  onClear: () => void;
  onSelectSuggestion?: (item: SearchableCalculator) => void;
}

export function SearchEmptyState({
  query,
  hasPublishedCalculators,
  suggestions,
  onClear,
  onSelectSuggestion,
}: SearchEmptyStateProps) {
  const trimmedQuery = query.trim();

  return (
    <div className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center md:p-8">
      <h2 className="type-h3 text-[var(--color-text-primary)]">No calculators found.</h2>
      <p className="mx-auto mt-2 max-w-md text-[14px] text-[var(--color-text-secondary)] md:text-[15px]">
        {hasPublishedCalculators
          ? "Try a different calculator name or keyword."
          : "Try a different calculator name or keyword. Calculators will appear here as they are published."}
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {trimmedQuery ? (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-[14px] font-medium text-[var(--color-text-primary)] transition-colors duration-150 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
          >
            Clear search
          </button>
        ) : null}
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-[var(--color-primary)] px-4 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[var(--color-primary-hover)]"
        >
          Browse available calculators
        </Link>
      </div>

      {hasPublishedCalculators && suggestions.length > 0 ? (
        <div className="mt-6 border-t border-[var(--color-border)] pt-5">
          <p className="text-[13px] font-medium text-[var(--color-text-secondary)]">
            Available calculators
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            {suggestions.slice(0, 6).map((item) => (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => onSelectSuggestion?.(item)}
                className="inline-flex min-h-[40px] items-center rounded-[8px] border border-[var(--color-border)] px-3 text-[13px] font-medium text-[var(--color-text-primary)] transition-colors duration-150 hover:border-[var(--color-primary)] hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)]"
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
