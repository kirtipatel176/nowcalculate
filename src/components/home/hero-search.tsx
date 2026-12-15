"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { SearchAutocomplete } from "@/components/search/search-autocomplete";
import { useCalculatorSearch } from "@/hooks/use-calculator-search";
import type { SearchableCalculator } from "@/lib/search/search-index";
import { recordRecentCalculatorId } from "@/lib/storage/browser-storage";
import type { CalculatorDefinition } from "@/types/calculator";

interface HeroSearchProps {
  calculators?: readonly CalculatorDefinition[];
}

export function HeroSearch({ calculators }: HeroSearchProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { query, setQuery, results, suggestions, isSearching, hasError, hasPublishedCalculators } =
    useCalculatorSearch({ calculators });

  const [isFocused, setIsFocused] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const trimmedQuery = query.trim();
  const displayedItems = trimmedQuery ? results : suggestions;

  // Keep dropdown closed when unfocused, or when focused & empty with no available suggestions.
  const isDropdownOpen =
    isFocused && !isDismissed && (trimmedQuery.length > 0 || displayedItems.length > 0);

  useEffect(() => {
    function handleOutsidePointerDown(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsFocused(false);
        setActiveIndex(-1);
      }
    }

    document.addEventListener("pointerdown", handleOutsidePointerDown);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointerDown);
    };
  }, []);

  function handleQueryChange(nextValue: string) {
    setQuery(nextValue);
    setIsDismissed(false);
    setActiveIndex(-1);
  }

  function handleClear() {
    setQuery("");
    setActiveIndex(-1);
    setIsDismissed(false);
    inputRef.current?.focus();
  }

  function handleSelectItem(item: SearchableCalculator) {
    recordRecentCalculatorId(item.id);
    setIsFocused(false);
    setIsDismissed(true);
    setActiveIndex(-1);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isDropdownOpen && activeIndex >= 0 && displayedItems[activeIndex]) {
      const target = displayedItems[activeIndex];
      handleSelectItem(target);
      router.push(target.href);
      return;
    }

    setIsFocused(false);
    setIsDismissed(true);
    setActiveIndex(-1);

    const searchUrl = trimmedQuery ? `/search?q=${encodeURIComponent(trimmedQuery)}` : "/search";
    router.push(searchUrl);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      if (isDropdownOpen) {
        event.preventDefault();
        setIsDismissed(true);
        setActiveIndex(-1);
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!isDropdownOpen && displayedItems.length > 0) {
        setIsDismissed(false);
        setActiveIndex(0);
        return;
      }
      if (displayedItems.length > 0) {
        setActiveIndex((prev) => (prev + 1) % displayedItems.length);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (isDropdownOpen && displayedItems.length > 0) {
        setActiveIndex((prev) => (prev <= 0 ? displayedItems.length - 1 : prev - 1));
      }
    }
  }

  const activeItem = activeIndex >= 0 ? displayedItems[activeIndex] : undefined;
  const activeDescendantId = activeItem ? `hero-search-option-${activeItem.id}` : undefined;

  const liveAnnouncement = !isDropdownOpen
    ? ""
    : isSearching
      ? "Searching calculators"
      : displayedItems.length > 0
        ? `${displayedItems.length} calculator ${displayedItems.length === 1 ? "result" : "results"} available`
        : "No calculators found";

  return (
    <div
      ref={containerRef}
      className="relative mt-5 w-full max-w-full md:mt-6 md:max-w-[600px] lg:max-w-[720px]"
    >
      <form role="search" onSubmit={handleSubmit} className="w-full">
        <label htmlFor="hero-search-input" className="sr-only">
          Search for a calculator
        </label>
        <div className="flex min-h-[50px] w-full items-center gap-1.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] pl-3 pr-1.5 transition-colors duration-150 focus-within:border-[var(--color-primary)] focus-within:ring-2 focus-within:ring-[var(--color-primary)]/15 md:min-h-[54px] md:gap-2 md:rounded-[10px] md:pl-4 md:pr-2 lg:min-h-[58px]">
          <Search
            size={20}
            strokeWidth={2}
            aria-hidden="true"
            className="shrink-0 text-[var(--color-text-secondary)]"
          />
          <input
            ref={inputRef}
            id="hero-search-input"
            type="text"
            inputMode="search"
            enterKeyHint="search"
            role="combobox"
            aria-expanded={isDropdownOpen}
            aria-controls="hero-search-listbox"
            aria-autocomplete="list"
            aria-activedescendant={activeDescendantId}
            placeholder="Search calculators, converters and tools..."
            autoComplete="off"
            spellCheck={false}
            value={query}
            onFocus={() => {
              setIsFocused(true);
              setIsDismissed(false);
            }}
            onChange={(event) => handleQueryChange(event.target.value)}
            onKeyDown={handleKeyDown}
            className="min-h-[44px] w-full min-w-0 bg-transparent text-[15px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none md:text-[16px]"
          />

          {query ? (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search query"
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[8px] text-[var(--color-text-secondary)] transition-colors duration-150 hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)]"
            >
              <X size={18} strokeWidth={2} aria-hidden="true" />
            </button>
          ) : null}

          <button
            type="submit"
            aria-label="Search"
            className="inline-flex min-h-[40px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-[7px] bg-[var(--color-primary)] px-3 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[var(--color-primary-hover)] md:min-h-[42px] md:rounded-[8px] md:px-5 md:text-[15px] lg:min-h-[44px]"
          >
            <Search size={18} strokeWidth={2} aria-hidden="true" className="sm:hidden" />
            <span className="hidden sm:inline">Search</span>
          </button>
        </div>
      </form>

      {isDropdownOpen ? (
        <SearchAutocomplete
          id="hero-search-listbox"
          itemIdPrefix="hero-search-option"
          query={query}
          items={displayedItems}
          activeIndex={activeIndex}
          isSearching={isSearching}
          hasError={hasError}
          hasPublishedCalculators={hasPublishedCalculators}
          onSelect={handleSelectItem}
          onHoverIndex={setActiveIndex}
          onClear={handleClear}
        />
      ) : null}

      <div className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </div>
    </div>
  );
}
