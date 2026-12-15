"use client";

import { useState } from "react";
import Link from "next/link";
import { getToolIconEntry } from "@/config/icons";
import { NAVIGATION_ITEMS } from "@/config/navigation";
import { CATEGORIES } from "@/data/categories";
import { getPublishedCategories } from "@/lib/validation/registry";
import type { CategoryDefinition } from "@/types/calculator";

interface CategoryMenuProps {
  onNavigate?: () => void;
  categories?: readonly CategoryDefinition[];
  calculatorCounts?: Readonly<Record<string, number>>;
}

export function CategoryMenu({
  onNavigate,
  categories = CATEGORIES,
  calculatorCounts,
}: CategoryMenuProps) {
  const [filter, setFilter] = useState("");
  const publishedCategories = getPublishedCategories(categories);
  const categoriesRoutePublished = NAVIGATION_ITEMS.some(
    (item) => item.id === "categories" && item.status === "published"
  );

  const normalizedFilter = filter.trim().toLowerCase();
  const visibleCategories = normalizedFilter
    ? publishedCategories.filter((cat) => cat.name.toLowerCase().includes(normalizedFilter))
    : publishedCategories;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] font-semibold text-[var(--color-text-secondary)]">
          Calculator Categories
        </p>
        {publishedCategories.length > 8 ? (
          <div className="w-full sm:w-64">
            <label htmlFor="category-menu-filter" className="sr-only">
              Filter categories
            </label>
            <input
              id="category-menu-filter"
              type="text"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder="Filter categories..."
              className="min-h-[38px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[13px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]"
            />
          </div>
        ) : null}
      </div>

      {visibleCategories.length > 0 ? (
        <ul className="grid max-h-[60vh] grid-cols-1 gap-1.5 overflow-y-auto md:grid-cols-3 lg:grid-cols-4">
          {visibleCategories.map((category) => {
            const iconEntry = getToolIconEntry(category.icon);
            const IconComponent = iconEntry.icon;
            const count = calculatorCounts?.[category.slug];

            return (
              <li key={category.slug}>
                <Link
                  href={`${category.routePrefix}/${category.slug}`}
                  onClick={onNavigate}
                  className="flex min-h-[44px] items-center gap-3 rounded-[8px] px-2.5 py-2 transition-colors duration-150 hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)]"
                >
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: category.iconColor }}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-white"
                  >
                    <IconComponent size={16} strokeWidth={2} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-medium text-[var(--color-text-primary)]">
                      {category.name}
                    </span>
                    {count !== undefined ? (
                      <span className="block text-[12px] text-[var(--color-text-secondary)] tabular-nums">
                        {count} tools
                      </span>
                    ) : null}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3 text-[13px] text-[var(--color-text-secondary)]">
          {publishedCategories.length === 0
            ? "Published categories will appear here once category pages are implemented."
            : `No categories match "${filter.trim()}".`}
        </p>
      )}

      {categoriesRoutePublished && publishedCategories.length > 0 ? (
        <div className="border-t border-[var(--color-border)] pt-3">
          <Link
            href="/categories"
            onClick={onNavigate}
            className="inline-flex min-h-[44px] items-center text-[14px] font-medium text-[var(--color-primary)] hover:underline"
          >
            View All Categories
          </Link>
        </div>
      ) : null}
    </div>
  );
}
