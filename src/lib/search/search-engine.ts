import type Fuse from "fuse.js";
import { SEARCH_CONFIG } from "@/config/search";
import { CALCULATORS } from "@/data/calculators";
import { CATEGORIES } from "@/data/categories";
import { normalizeQuery } from "@/lib/search/normalize-query";
import { buildSearchIndex, type SearchableCalculator } from "@/lib/search/search-index";
import { rankSearchResults, type RankedSearchCandidate } from "@/lib/search/search-ranking";
import type { CalculatorDefinition, CategoryDefinition } from "@/types/calculator";

export interface SearchEngine {
  search: (query: string, limit?: number) => Promise<SearchableCalculator[]>;
  getSuggestions: (recentIds?: readonly string[], limit?: number) => SearchableCalculator[];
  getCount: () => number;
}

export function getDefaultSuggestions(
  index: readonly SearchableCalculator[],
  recentIds: readonly string[] = [],
  limit: number = SEARCH_CONFIG.maxDefaultSuggestions
): SearchableCalculator[] {
  const byId = new Map(index.map((item) => [item.id, item]));
  const suggestions: SearchableCalculator[] = [];
  const seen = new Set<string>();

  for (const id of recentIds) {
    const item = byId.get(id);
    if (item && !seen.has(item.id)) {
      seen.add(item.id);
      suggestions.push(item);
    }
  }

  for (const item of index) {
    if (item.popular && !seen.has(item.id)) {
      seen.add(item.id);
      suggestions.push(item);
    }
  }

  for (const item of index) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      suggestions.push(item);
    }
  }

  return suggestions.slice(0, limit);
}

export function createSearchEngine(
  calculators: readonly CalculatorDefinition[] = CALCULATORS,
  categories: readonly CategoryDefinition[] = CATEGORIES
): SearchEngine {
  const index = buildSearchIndex(calculators, categories);
  let fusePromise: Promise<Fuse<SearchableCalculator> | null> | null = null;

  async function getFuse(): Promise<Fuse<SearchableCalculator> | null> {
    if (!fusePromise) {
      fusePromise = import("fuse.js")
        .then(({ default: FuseConstructor }) => {
          return new FuseConstructor(index, {
            includeScore: true,
            threshold: SEARCH_CONFIG.fuseThreshold,
            ignoreLocation: false,
            distance: 120,
            minMatchCharLength: SEARCH_CONFIG.minMatchCharLength,
            keys: [
              { name: "name", weight: 0.45 },
              { name: "abbreviations", weight: 0.2 },
              { name: "alternativeNames", weight: 0.15 },
              { name: "synonyms", weight: 0.12 },
              { name: "keywords", weight: 0.08 },
            ],
          });
        })
        .catch(() => null);
    }
    return fusePromise;
  }

  return {
    async search(
      query: string,
      limit: number = SEARCH_CONFIG.maxAutocompleteResults
    ): Promise<SearchableCalculator[]> {
      const normalized = normalizeQuery(query);
      if (!normalized || index.length === 0) {
        return [];
      }

      const candidates: RankedSearchCandidate[] = [];

      // Fast pre-normalized pass: captures exact, prefix, abbreviation, synonym, and category
      // matches in O(N) string checks without invoking fuzzy Bitap unless needed.
      for (const item of index) {
        const norm = item._norm;
        const directMatch =
          norm.name.includes(normalized) ||
          norm.slug.includes(normalized) ||
          norm.categoryName.includes(normalized) ||
          norm.subcategory.includes(normalized) ||
          norm.abbreviations.some((abbr) => abbr === normalized) ||
          norm.aliases.some((alt) => alt.includes(normalized)) ||
          norm.terms.some((term) => term.includes(normalized));
        if (directMatch) {
          candidates.push({ item, fuseScore: 0 });
        }
      }

      const hasExactMatch = candidates.some(
        (c) => c.item._norm.name === normalized || c.item._norm.aliases.includes(normalized)
      );

      if (!hasExactMatch && candidates.length < limit) {
        const fuse = await getFuse();
        const fuseResults = fuse ? fuse.search(normalized, { limit: Math.max(limit * 2, 16) }) : [];
        for (const result of fuseResults) {
          candidates.push({
            item: result.item,
            fuseScore: result.score,
          });
        }
      }

      return rankSearchResults(normalized, candidates, limit);
    },

    getSuggestions(
      recentIds: readonly string[] = [],
      limit: number = SEARCH_CONFIG.maxDefaultSuggestions
    ): SearchableCalculator[] {
      return getDefaultSuggestions(index, recentIds, limit);
    },

    getCount(): number {
      return index.length;
    },
  };
}

let sharedSearchEngine: SearchEngine | null = null;

/**
 * Shared singleton search engine for the default published calculator registry.
 * Reused across the homepage hero search, global header search dialog, and /search page.
 */
export function getSharedSearchEngine(): SearchEngine {
  if (!sharedSearchEngine) {
    sharedSearchEngine = createSearchEngine();
  }
  return sharedSearchEngine;
}
