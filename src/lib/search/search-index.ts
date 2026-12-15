import type { ToolIconId } from "@/config/icons";
import { CALCULATOR_SYNONYMS } from "@/config/search";
import { CALCULATORS } from "@/data/calculators";
import { CATEGORIES } from "@/data/categories";
import { normalizeQuery } from "@/lib/search/normalize-query";
import { getCalculatorHref, getPublishedCalculators } from "@/lib/validation/registry";
import type { CalculatorDefinition, CategoryDefinition } from "@/types/calculator";

export interface SearchableCalculator {
  id: string;
  slug: string;
  name: string;
  category: string;
  categoryName: string;
  subcategory: string;
  shortDescription: string;
  keywords: readonly string[];
  synonyms: readonly string[];
  abbreviations: readonly string[];
  alternativeNames: readonly string[];
  icon: ToolIconId;
  iconColor: string;
  href: string;
  popular: boolean;
  /** Pre-normalized fields for O(1) per-query matching at 5,000+ scale */
  _norm: {
    name: string;
    slug: string;
    categoryName: string;
    subcategory: string;
    aliases: readonly string[];
    terms: readonly string[];
    abbreviations: readonly string[];
  };
}

export function buildSearchIndex(
  calculators: readonly CalculatorDefinition[] = CALCULATORS,
  categories: readonly CategoryDefinition[] = CATEGORIES
): SearchableCalculator[] {
  const categoryNameBySlug = new Map<string, string>(categories.map((cat) => [cat.slug, cat.name]));

  return getPublishedCalculators(calculators).map((calc) => {
    const enrichment = CALCULATOR_SYNONYMS[calc.id];
    const categoryName = categoryNameBySlug.get(calc.category) ?? calc.category;
    const synonyms = enrichment?.synonyms ?? [];
    const abbreviations = enrichment?.abbreviations ?? [];

    return {
      id: calc.id,
      slug: calc.slug,
      name: calc.name,
      category: calc.category,
      categoryName,
      subcategory: calc.subcategory,
      shortDescription: calc.shortDescription,
      keywords: calc.keywords,
      synonyms,
      abbreviations,
      alternativeNames: calc.alternativeNames,
      icon: calc.icon,
      iconColor: calc.iconColor,
      href: getCalculatorHref(calc),
      popular: calc.popular,
      _norm: {
        name: normalizeQuery(calc.name),
        slug: normalizeQuery(calc.slug),
        categoryName: normalizeQuery(categoryName),
        subcategory: normalizeQuery(calc.subcategory),
        aliases: [...abbreviations, ...calc.alternativeNames].map(normalizeQuery),
        terms: [...calc.keywords, ...synonyms].map(normalizeQuery),
        abbreviations: abbreviations.map(normalizeQuery),
      },
    };
  });
}
