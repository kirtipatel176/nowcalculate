"use client";

import { forwardRef } from "react";
import { Search, X } from "lucide-react";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  activeDescendantId?: string;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  { value, onChange, onClear, onKeyDown, activeDescendantId },
  ref
) {
  return (
    <div className="flex items-center gap-2 border-b border-[var(--color-border)] px-3 py-2.5">
      <Search
        size={18}
        strokeWidth={2}
        aria-hidden="true"
        className="shrink-0 text-[var(--color-text-secondary)]"
      />
      <label htmlFor="universal-search-input" className="sr-only">
        Search calculators and unit converters
      </label>
      <input
        ref={ref}
        id="universal-search-input"
        type="text"
        role="combobox"
        aria-expanded="true"
        aria-controls="universal-search-results"
        aria-autocomplete="list"
        aria-activedescendant={activeDescendantId}
        placeholder="Search calculators, converters and tools..."
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        className="min-h-[44px] w-full bg-transparent text-[15px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none"
      />
      {value ? (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search query"
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[10px] text-[var(--color-text-secondary)] transition-colors duration-150 hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)]"
        >
          <X size={18} strokeWidth={2} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
});
