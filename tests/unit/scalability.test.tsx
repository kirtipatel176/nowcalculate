import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CalculatorDirectory } from "@/components/directory/calculator-directory";
import { CATEGORIES } from "@/data/categories";
import {
  computePublishedCategoryCounts,
  filterAndSortCalculators,
  paginateItems,
} from "@/lib/directory/directory-utils";
import { createSearchEngine } from "@/lib/search/search-engine";
import type { CalculatorDefinition } from "@/types/calculator";

function generateSyntheticDataset(count: number): CalculatorDefinition[] {
  const pubCats = CATEGORIES.filter(
    (c) => c.status === "published" && c.routePrefix === "/calculators"
  );
  const result: CalculatorDefinition[] = [];
  for (let i = 0; i < count; i++) {
    const cat = pubCats[i % pubCats.length];
    result.push({
      id: `synthetic-calc-${i}`,
      slug: `synthetic-calc-${i}`,
      name: `Synthetic Calculator ${String(i).padStart(4, "0")}`,
      shortDescription: `Synthetic test calculator #${i} for performance verification.`,
      cardDescription: `Synthetic tool #${i}`,
      category: cat.slug,
      subcategory: "general",
      icon: cat.icon,
      iconColor: cat.iconColor,
      keywords: ["synthetic", `tool${i}`, cat.slug],
      alternativeNames: [`Alt Tool ${i}`],
      seoTitle: `Synthetic Calculator ${i} | 500tools`,
      seoDescription: `Synthetic test calculator description number ${i} for registry testing.`,
      countries: ["GLOBAL"],
      status: "published",
      popular: i % 10 === 0,
      publishedAt: "2026-12-15",
      lastReviewedAt: "2026-12-15",
      formulaIds: [],
      relatedIds: [],
    });
  }
  return result;
}

describe("Scalability benchmarks (50 to 5,000 calculators)", () => {
  for (const size of [50, 100, 500, 1000, 5000] as const) {
    it(`filters, sorts, paginates, and counts ${size} synthetic calculators swiftly`, async () => {
      const dataset = generateSyntheticDataset(size);

      const t0 = performance.now();
      const sorted = filterAndSortCalculators(dataset, { sort: "a-z" });
      const paginated = paginateItems(sorted, 1, 48);
      const counts = computePublishedCategoryCounts(dataset, CATEGORIES);
      const totalCounted = counts.reduce((sum, item) => sum + item.count, 0);
      const elapsedDirMs = performance.now() - t0;

      expect(sorted).toHaveLength(size);
      expect(totalCounted).toBe(size);
      expect(paginated.items).toHaveLength(Math.min(48, size));
      expect(paginated.totalPages).toBe(Math.ceil(size / 48));
      expect(elapsedDirMs).toBeLessThan(150);

      const engine = createSearchEngine(dataset, CATEGORIES);
      const s0 = performance.now();
      const hits = await engine.search(
        `Synthetic Calculator ${String(size - 1).padStart(4, "0")}`,
        8
      );
      const elapsedSearchMs = performance.now() - s0;

      expect(hits.length).toBeGreaterThan(0);
      expect(hits[0].id).toBe(`synthetic-calc-${size - 1}`);
      expect(elapsedSearchMs).toBeLessThan(400);
    });
  }

  it("renders at most 48 card links when directory holds 5,000 calculators", () => {
    const dataset5000 = generateSyntheticDataset(5000);
    render(
      <CalculatorDirectory
        calculators={dataset5000}
        categories={CATEGORIES}
        showSidebar
        pageSize={48}
      />
    );

    expect(screen.getByText("1–48 of 5000")).toBeInTheDocument();
    expect(screen.getByText("Page 1 of 105")).toBeInTheDocument();

    const calcLinks = screen
      .getAllByRole("link")
      .filter((a) => a.getAttribute("href")?.includes("synthetic-calc-"));
    expect(calcLinks).toHaveLength(48);
  });
});
