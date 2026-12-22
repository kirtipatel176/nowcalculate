import { describe, expect, it } from "vitest";
import { CALCULATORS, SAMPLE_CALCULATORS } from "@/data/calculators";
import { CATEGORIES } from "@/data/categories";
import {
  getCalculatorHref,
  getPopularPublishedCalculators,
  getPublishedCalculators,
  validateCalculatorRegistry,
} from "@/lib/validation/registry";
import type { CalculatorDefinition } from "@/types/calculator";

describe("Calculator registry validation", () => {
  it("validates all production and sample calculator definitions without errors", () => {
    const prodResult = validateCalculatorRegistry(CALCULATORS, CATEGORIES);
    expect(prodResult.valid).toBe(true);
    expect(prodResult.errors).toEqual([]);

    const sampleResult = validateCalculatorRegistry(SAMPLE_CALCULATORS, CATEGORIES);
    expect(sampleResult.valid).toBe(true);
    expect(sampleResult.errors).toEqual([]);
  });

  it("detects duplicate calculator ids", () => {
    const duplicate: CalculatorDefinition[] = [
      SAMPLE_CALCULATORS[0],
      { ...SAMPLE_CALCULATORS[1], id: SAMPLE_CALCULATORS[0].id },
    ];
    const result = validateCalculatorRegistry(duplicate);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("Duplicate calculator id"))).toBe(true);
  });

  it("detects duplicate slugs within the same category", () => {
    const duplicateSlug: CalculatorDefinition[] = [
      SAMPLE_CALCULATORS[0],
      {
        ...SAMPLE_CALCULATORS[1],
        id: "another-finance-calc",
        category: SAMPLE_CALCULATORS[0].category,
        slug: SAMPLE_CALCULATORS[0].slug,
      },
    ];
    const result = validateCalculatorRegistry(duplicateSlug);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("Duplicate calculator slug"))).toBe(true);
  });

  it("excludes draft calculators from published and popular lists", () => {
    expect(getPublishedCalculators(SAMPLE_CALCULATORS)).toHaveLength(0);
    expect(getPopularPublishedCalculators(SAMPLE_CALCULATORS)).toHaveLength(0);

    const withPublished: CalculatorDefinition[] = [
      ...SAMPLE_CALCULATORS,
      { ...SAMPLE_CALCULATORS[0], id: "published-emi", status: "published" },
    ];
    expect(getPublishedCalculators(withPublished)).toHaveLength(1);
    expect(getPopularPublishedCalculators(withPublished)).toHaveLength(1);

    // Ensure all 64 published calculators/converters appear while SAMPLE_CALCULATORS (draft) stay excluded
    expect(getPublishedCalculators(CALCULATORS)).toHaveLength(64);
    expect(getPublishedCalculators(CALCULATORS).some((c) => c.id === "mortgage-calculator")).toBe(
      true
    );
  });

  it("builds converter URLs under /converters and calculators under /calculators", () => {
    expect(getCalculatorHref({ category: "unit-conversion", slug: "kg-to-lbs" })).toBe(
      "/converters/kg-to-lbs"
    );
    expect(getCalculatorHref({ category: "finance", slug: "emi-calculator" })).toBe(
      "/calculators/finance/emi-calculator"
    );
  });
});
