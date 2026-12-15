"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { ToolIcon } from "@/components/shared/tool-icon";
import type { SearchableCalculator } from "@/lib/search/search-index";
import { cn } from "@/lib/utils";

interface SearchAutocompleteProps {
  id: string;
  itemIdPrefix: string;
  query: string;
  items: readonly SearchableCalculator[];
  activeIndex: number;
  isSearching: boolean;
  hasError: boolean;
  hasPublishedCalculators: boolean;
  onSelect: (item: SearchableCalculator) => void;
  onHoverIndex: (index: number) => void;
  onClear: () => void;
}

export function SearchAutocomplete({
  id,
  itemIdPrefix,
  query,
  items,
  activeIndex,
  isSearching,
  hasError,
  hasPublishedCalculators,
  onSelect,
  onHoverIndex,
  onClear,
}: SearchAutocompleteProps) {
  const trimmedQuery = query.trim();
  const heading = trimmedQuery ? "Matching calculators" : "Suggested calculators";

  return (
    <div
      id={id}
      role="listbox"
      aria-label={heading}
      className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 max-h-[360px] overflow-y-auto rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 text-left"
    >
      {hasError ? (
        <div className="px-3 py-4 text-center text-[14px] text-[var(--color-text-secondary)]">
          Search index could not be loaded. Please try submitting your search.
        </div>
      ) : isSearching ? (
        <div className="px-3 py-4 text-center text-[14px] text-[var(--color-text-secondary)]">
          Searching calculators...
        </div>
      ) : items.length === 0 ? (
        <div className="px-3 py-4 text-center">
          <p className="text-[14px] font-medium text-[var(--color-text-primary)]">
            {hasPublishedCalculators
              ? "No calculators found."
              : "No published calculators available yet."}
          </p>
          <p className="mt-1 text-[13px] text-[var(--color-text-secondary)]">
            {hasPublishedCalculators
              ? "Try a different calculator name or keyword."
              : "Calculators will appear here as they are published."}
          </p>
          {trimmedQuery ? (
            <button
              type="button"
              onClick={onClear}
              className="mt-2.5 inline-flex min-h-[36px] items-center justify-center rounded-[8px] border border-[var(--color-border)] px-3 text-[13px] font-medium text-[var(--color-text-primary)] transition-colors duration-150 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              Clear search
            </button>
          ) : null}
        </div>
      ) : (
        <>
          <p className="px-3 py-1.5 text-[12px] font-medium text-[var(--color-text-secondary)]">
            {heading}
          </p>
          <ul className="space-y-0.5">
            {items.map((item, index) => {
              const isSelected = index === activeIndex;
              return (
                <li
                  key={item.id}
                  id={`${itemIdPrefix}-${item.id}`}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => onHoverIndex(index)}
                >
                  <Link
                    href={item.href}
                    onClick={() => onSelect(item)}
                    className={cn(
                      "flex min-h-[48px] items-center justify-between gap-3 rounded-[8px] border-l-2 px-3 py-2 transition-colors duration-150",
                      isSelected
                        ? "border-l-[var(--color-primary)] bg-[var(--color-selected-bg)] text-[var(--color-primary)]"
                        : "border-l-transparent text-[var(--color-text-primary)] hover:bg-[var(--color-selected-bg)]"
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <ToolIcon icon={item.icon} color={item.iconColor} compact />
                      <span className="min-w-0">
                        <span className="block truncate text-[15px] font-medium">{item.name}</span>
                        <span className="block truncate text-[13px] text-[var(--color-text-secondary)]">
                          {item.categoryName}
                        </span>
                      </span>
                    </span>
                    <ChevronRight
                      size={16}
                      strokeWidth={2}
                      aria-hidden="true"
                      className="shrink-0 text-[var(--color-text-secondary)]"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
