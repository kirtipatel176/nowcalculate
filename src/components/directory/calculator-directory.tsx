"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { CalculatorCard } from "@/components/shared/calculator-card";
import { EmptyState } from "@/components/shared/empty-state";
import {
  computePublishedCategoryCounts,
  filterAndSortCalculators,
  paginateItems,
  type DirectorySortOrder,
} from "@/lib/directory/directory-utils";
import { getCalculatorHref, getCardDescription, getCategoryHref } from "@/lib/validation/registry";
import { cn } from "@/lib/utils";
import type { CalculatorDefinition, CategoryDefinition } from "@/types/calculator";

interface CalculatorDirectoryProps {
  calculators: readonly CalculatorDefinition[];
  categories?: readonly CategoryDefinition[];
  showSidebar?: boolean;
  pageSize?: number;
  initialSort?: DirectorySortOrder;
  emptyTitle?: string;
}

export function CalculatorDirectory({
  calculators,
  categories = [],
  showSidebar = false,
  pageSize = 48,
  initialSort = "a-z",
  emptyTitle = "No calculators match your filter",
}: CalculatorDirectoryProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sort, setSort] = useState<DirectorySortOrder>(initialSort);
  const [page, setPage] = useState(1);

  const categoryCounts = useMemo(
    () => computePublishedCategoryCounts(calculators, categories),
    [calculators, categories]
  );

  const filtered = useMemo(
    () =>
      filterAndSortCalculators(calculators, {
        query,
        category: selectedCategory,
        sort,
      }),
    [calculators, query, selectedCategory, sort]
  );

  const paginated = useMemo(
    () => paginateItems(filtered, page, pageSize),
    [filtered, page, pageSize]
  );

  function handleCategoryChange(cat: string) {
    setSelectedCategory(cat);
    setPage(1);
  }

  function handleQueryChange(nextQuery: string) {
    setQuery(nextQuery);
    setPage(1);
  }

  function handleSortChange(nextSort: DirectorySortOrder) {
    setSort(nextSort);
    setPage(1);
  }

  return (
    <div
      className={cn(
        showSidebar ? "grid grid-cols-1 gap-5 lg:grid-cols-[220px_minmax(0,1fr)]" : "space-y-4"
      )}
    >
      {showSidebar && categoryCounts.length > 0 ? (
        <aside aria-label="Filter by category" className="hidden lg:block">
          <div className="sticky top-[74px] rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5">
            <p className="mb-2 px-2 text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              Categories
            </p>
            <nav aria-label="Directory categories" className="space-y-0.5">
              <button
                type="button"
                onClick={() => handleCategoryChange("all")}
                className={cn(
                  "flex min-h-[36px] w-full items-center justify-between rounded-[6px] px-2.5 text-left text-[13px] font-medium transition-colors",
                  selectedCategory === "all"
                    ? "bg-[var(--color-selected-bg)] text-[var(--color-primary)]"
                    : "text-[var(--color-text-primary)] hover:bg-[var(--color-bg-page)]"
                )}
              >
                <span>All Tools</span>
                <span className="tabular-nums text-[12px] text-[var(--color-text-muted)]">
                  {calculators.filter((c) => c.status === "published").length}
                </span>
              </button>

              {categoryCounts.map(({ category, count }) => {
                const active = selectedCategory === category.slug;
                return (
                  <div key={category.slug} className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleCategoryChange(category.slug)}
                      className={cn(
                        "flex min-h-[34px] flex-1 items-center justify-between rounded-[6px] px-2.5 text-left text-[13px] transition-colors",
                        active
                          ? "bg-[var(--color-selected-bg)] font-medium text-[var(--color-primary)]"
                          : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-page)] hover:text-[var(--color-text-primary)]"
                      )}
                    >
                      <span className="truncate">{category.name}</span>
                      <span className="ml-1.5 shrink-0 tabular-nums text-[11.5px] text-[var(--color-text-muted)]">
                        {count}
                      </span>
                    </button>
                    <Link
                      href={getCategoryHref(category)}
                      aria-label={`Open ${category.name} page`}
                      title={`Open ${category.name}`}
                      className="inline-flex h-[30px] w-[24px] shrink-0 items-center justify-center rounded-[5px] text-[var(--color-text-muted)] hover:bg-[var(--color-bg-page)] hover:text-[var(--color-primary)]"
                    >
                      <ChevronRight size={14} />
                    </Link>
                  </div>
                );
              })}
            </nav>
          </div>
        </aside>
      ) : null}

      <div className="min-w-0 space-y-3">
        {/* Search, Category Dropdown (mobile), Sort & Count Toolbar */}
        <div className="flex flex-col gap-2 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="relative min-w-0 flex-1 sm:max-w-[320px]">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
            />
            <input
              type="search"
              aria-label="Filter calculators"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Filter tools by name or keyword..."
              className="min-h-[44px] w-full rounded-[7px] border border-[var(--color-border)] bg-[var(--color-bg-page)] pl-9 pr-9 text-[14px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:bg-[var(--color-surface)] focus:outline-none md:min-h-[38px]"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear filter"
                onClick={() => handleQueryChange("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
              >
                <X size={15} />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {showSidebar && categoryCounts.length > 0 ? (
              <select
                aria-label="Filter category"
                value={selectedCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="min-h-[44px] flex-1 rounded-[7px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[13.5px] font-medium text-[var(--color-text-primary)] lg:hidden"
              >
                <option value="all">All Categories</option>
                {categoryCounts.map(({ category, count }) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name} ({count})
                  </option>
                ))}
              </select>
            ) : null}

            <select
              aria-label="Sort calculators"
              value={sort}
              onChange={(e) => handleSortChange(e.target.value as DirectorySortOrder)}
              className="min-h-[44px] rounded-[7px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[13.5px] font-medium text-[var(--color-text-primary)] md:min-h-[38px]"
            >
              <option value="a-z">Sort: A – Z</option>
              <option value="z-a">Sort: Z – A</option>
              <option value="popular">Sort: Popular</option>
              <option value="newest">Sort: Recently Added</option>
            </select>

            <span className="ml-auto text-[12.5px] font-medium text-[var(--color-text-secondary)] tabular-nums sm:ml-1">
              {paginated.totalItems === 0
                ? "0 tools"
                : `${paginated.startIndex}–${paginated.endIndex} of ${paginated.totalItems}`}
            </span>
          </div>
        </div>

        {/* Grid */}
        {paginated.items.length === 0 ? (
          <div className="space-y-3">
            <EmptyState
              title={emptyTitle}
              description="Try clearing your search query or switching to All Tools."
            />
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedCategory("all");
                  setPage(1);
                }}
                className="min-h-[44px] rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-[13.5px] font-medium text-[var(--color-primary)] hover:border-[var(--color-primary)]"
              >
                Reset filters
              </button>
            </div>
          </div>
        ) : (
          <div className={showSidebar ? "sc-card-grid-sidebar" : "sc-card-grid"}>
            {paginated.items.map((calc) => (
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
        )}

        {/* Pagination */}
        {paginated.totalPages > 1 ? (
          <nav
            aria-label="Calculator directory pagination"
            className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3"
          >
            <button
              type="button"
              disabled={paginated.currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-[7px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[13.5px] font-medium text-[var(--color-text-primary)] hover:border-[var(--color-primary)] disabled:opacity-45"
            >
              <ChevronLeft size={16} />
              <span>Previous</span>
            </button>

            <span className="text-[13px] font-medium text-[var(--color-text-secondary)] tabular-nums">
              Page {paginated.currentPage} of {paginated.totalPages}
            </span>

            <button
              type="button"
              disabled={paginated.currentPage >= paginated.totalPages}
              onClick={() => setPage((p) => Math.min(paginated.totalPages, p + 1))}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-[7px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[13.5px] font-medium text-[var(--color-text-primary)] hover:border-[var(--color-primary)] disabled:opacity-45"
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </button>
          </nav>
        ) : null}
      </div>
    </div>
  );
}
