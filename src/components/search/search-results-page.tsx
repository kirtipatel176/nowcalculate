"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, Search, X } from "lucide-react";
import { SearchEmptyState } from "@/components/search/search-empty-state";
import { CalculatorCard } from "@/components/shared/calculator-card";
import { Container } from "@/components/shared/container";
import { useCalculatorSearch } from "@/hooks/use-calculator-search";
import { recordRecentCalculatorId } from "@/lib/storage/browser-storage";
import { cn } from "@/lib/utils";
import type { CalculatorDefinition } from "@/types/calculator";

interface SearchResultsPageProps {
  calculators?: readonly CalculatorDefinition[];
}

export function SearchResultsPage({ calculators }: SearchResultsPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";
  const inputRef = useRef<HTMLInputElement>(null);

  const { query, setQuery, results, suggestions, isSearching, hasError, hasPublishedCalculators } =
    useCalculatorSearch({
      calculators,
      initialQuery: urlQuery,
      limit: 100,
      debounceMs: 50,
    });

  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const trimmedQuery = query.trim();
  const baseResults = trimmedQuery ? results : suggestions;

  const availableCategories = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of baseResults) {
      if (!map.has(item.category)) {
        map.set(item.category, item.categoryName);
      }
    }
    return Array.from(map.entries()).map(([slug, name]) => ({ slug, name }));
  }, [baseResults]);

  const activeCategory = availableCategories.some((cat) => cat.slug === selectedCategory)
    ? selectedCategory
    : "all";

  const filteredResults = useMemo(() => {
    if (activeCategory === "all") {
      return baseResults;
    }
    return baseResults.filter((item) => item.category === activeCategory);
  }, [baseResults, activeCategory]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = query.trim();
    setSelectedCategory("all");
    router.push(next ? `/search?q=${encodeURIComponent(next)}` : "/search");
  }

  function handleClear() {
    setQuery("");
    setSelectedCategory("all");
    router.push("/search");
    inputRef.current?.focus();
  }

  return (
    <main id="main-content" className="py-6 md:py-8 lg:py-10">
      <Container>
        <div className="mx-auto max-w-4xl space-y-6">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px]">
            <Link
              href="/"
              className="text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-primary)]"
            >
              Home
            </Link>
            <ChevronRight
              size={14}
              strokeWidth={2}
              aria-hidden="true"
              className="text-[var(--color-text-secondary)]"
            />
            <span aria-current="page" className="font-medium text-[var(--color-text-primary)]">
              Search
            </span>
          </nav>

          <div className="space-y-3">
            <h1 className="type-h1">Search results</h1>
            <form role="search" onSubmit={handleSubmit} className="w-full max-w-[720px]">
              <label htmlFor="search-results-input" className="sr-only">
                Search for a calculator
              </label>
              <div className="flex min-h-[50px] w-full items-center gap-1.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] pl-3 pr-1.5 transition-colors duration-150 focus-within:border-[var(--color-primary)] focus-within:ring-2 focus-within:ring-[var(--color-primary)]/15 md:min-h-[54px] md:gap-2 md:rounded-[10px] md:pl-4 md:pr-2">
                <Search
                  size={20}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="shrink-0 text-[var(--color-text-secondary)]"
                />
                <input
                  ref={inputRef}
                  id="search-results-input"
                  type="text"
                  inputMode="search"
                  enterKeyHint="search"
                  placeholder="Search for a calculator..."
                  autoComplete="off"
                  spellCheck={false}
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setSelectedCategory("all");
                  }}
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
                  className="inline-flex min-h-[40px] min-w-[44px] shrink-0 items-center justify-center rounded-[7px] bg-[var(--color-primary)] px-3 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[var(--color-primary-hover)] md:min-h-[42px] md:rounded-[8px] md:px-5 md:text-[15px]"
                >
                  <Search size={18} strokeWidth={2} aria-hidden="true" className="sm:hidden" />
                  <span className="hidden sm:inline">Search</span>
                </button>
              </div>
            </form>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-3">
            <p className="text-[14px] text-[var(--color-text-secondary)]" aria-live="polite">
              {isSearching ? (
                "Searching calculators..."
              ) : trimmedQuery ? (
                <>
                  <span className="font-semibold tabular-nums text-[var(--color-text-primary)]">
                    {filteredResults.length}
                  </span>{" "}
                  {filteredResults.length === 1 ? "result" : "results"} for{" "}
                  <span className="font-medium text-[var(--color-text-primary)]">
                    &ldquo;{trimmedQuery}&rdquo;
                  </span>
                </>
              ) : (
                <>
                  Showing{" "}
                  <span className="font-semibold tabular-nums text-[var(--color-text-primary)]">
                    {filteredResults.length}
                  </span>{" "}
                  suggested {filteredResults.length === 1 ? "calculator" : "calculators"}
                </>
              )}
            </p>

            {availableCategories.length > 1 ? (
              <div
                role="group"
                aria-label="Filter results by category"
                className="flex flex-wrap items-center gap-1.5"
              >
                <button
                  type="button"
                  onClick={() => setSelectedCategory("all")}
                  aria-pressed={activeCategory === "all"}
                  className={cn(
                    "min-h-[36px] rounded-[8px] border px-3 text-[13px] font-medium transition-colors duration-150",
                    activeCategory === "all"
                      ? "border-[var(--color-primary)] bg-[var(--color-selected-bg)] text-[var(--color-primary)]"
                      : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                  )}
                >
                  All
                </button>
                {availableCategories.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => setSelectedCategory(cat.slug)}
                    aria-pressed={activeCategory === cat.slug}
                    className={cn(
                      "min-h-[36px] rounded-[8px] border px-3 text-[13px] font-medium transition-colors duration-150",
                      activeCategory === cat.slug
                        ? "border-[var(--color-primary)] bg-[var(--color-selected-bg)] text-[var(--color-primary)]"
                        : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                    )}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {hasError ? (
            <div className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center text-[14px] text-[var(--color-text-secondary)]">
              Unable to load the search index right now. Please try again.
            </div>
          ) : isSearching ? (
            <div className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center text-[14px] text-[var(--color-text-secondary)]">
              Searching calculators...
            </div>
          ) : filteredResults.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {filteredResults.map((item) => (
                <CalculatorCard
                  key={item.id}
                  href={item.href}
                  title={item.name}
                  description={item.shortDescription}
                  icon={item.icon}
                  iconColor={item.iconColor}
                  showIndicator
                  onClick={() => recordRecentCalculatorId(item.id)}
                />
              ))}
            </div>
          ) : (
            <SearchEmptyState
              query={query}
              hasPublishedCalculators={hasPublishedCalculators}
              suggestions={suggestions}
              onClear={handleClear}
              onSelectSuggestion={(item) => recordRecentCalculatorId(item.id)}
            />
          )}
        </div>
      </Container>
    </main>
  );
}
