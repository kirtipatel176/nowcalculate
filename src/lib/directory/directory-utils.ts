import type { CalculatorDefinition, CategoryDefinition } from "@/types/calculator";

export type DirectorySortOrder = "a-z" | "z-a" | "newest" | "popular";

export interface DirectoryFilterOptions {
  query?: string;
  category?: string;
  sort?: DirectorySortOrder;
  favoritesOnlyIds?: readonly string[];
}

export function filterAndSortCalculators(
  calculators: readonly CalculatorDefinition[],
  options: DirectoryFilterOptions = {}
): CalculatorDefinition[] {
  const { query = "", category = "all", sort = "a-z", favoritesOnlyIds } = options;
  const trimmed = query.trim().toLowerCase();
  const favSet = favoritesOnlyIds ? new Set(favoritesOnlyIds) : null;

  const filtered = calculators.filter((calc) => {
    if (calc.status !== "published") return false;
    if (category !== "all" && calc.category !== category) return false;
    if (favSet && !favSet.has(calc.id)) return false;
    if (!trimmed) return true;

    if (calc.name.toLowerCase().includes(trimmed)) return true;
    if (calc.slug.toLowerCase().includes(trimmed)) return true;
    if (calc.category.toLowerCase().includes(trimmed)) return true;
    if (calc.shortDescription.toLowerCase().includes(trimmed)) return true;
    if (calc.keywords.some((kw) => kw.toLowerCase().includes(trimmed))) return true;
    if (calc.alternativeNames.some((alt) => alt.toLowerCase().includes(trimmed))) return true;
    return false;
  });

  const sorted = [...filtered];
  if (sort === "a-z") {
    sorted.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sort === "z-a") {
    sorted.sort((a, b) => b.name.localeCompare(a.name));
  } else if (sort === "newest") {
    sorted.sort(
      (a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.name.localeCompare(b.name)
    );
  } else {
    sorted.sort((a, b) => Number(b.popular) - Number(a.popular) || a.name.localeCompare(b.name));
  }

  return sorted;
}

export function paginateItems<T>(
  items: readonly T[],
  page: number,
  pageSize = 48
): {
  items: T[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
} {
  const safeSize = Math.max(1, pageSize);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const currentPage = Math.min(Math.max(1, Math.floor(page)), totalPages);
  const start = (currentPage - 1) * safeSize;
  const sliced = items.slice(start, start + safeSize);

  return {
    items: sliced,
    currentPage,
    totalPages,
    totalItems,
    startIndex: totalItems === 0 ? 0 : start + 1,
    endIndex: start + sliced.length,
  };
}

export function computePublishedCategoryCounts(
  calculators: readonly CalculatorDefinition[],
  categories: readonly CategoryDefinition[]
): { category: CategoryDefinition; count: number }[] {
  const counts: Record<string, number> = {};
  for (const calc of calculators) {
    if (calc.status === "published") {
      counts[calc.category] = (counts[calc.category] ?? 0) + 1;
    }
  }
  return categories
    .filter((c) => c.status === "published" && (counts[c.slug] ?? 0) > 0)
    .map((category) => ({ category, count: counts[category.slug] ?? 0 }));
}
