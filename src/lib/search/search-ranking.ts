import { normalizeQuery, tokenizeQuery } from "@/lib/search/normalize-query";
import type { SearchableCalculator } from "@/lib/search/search-index";

export interface RankedSearchCandidate {
  item: SearchableCalculator;
  fuseScore?: number;
}

function hasAllQueryTokens(targetText: string, queryTokens: readonly string[]): boolean {
  if (queryTokens.length === 0) {
    return false;
  }
  const targetWords = targetText.split(" ").filter(Boolean);
  return queryTokens.every((token) =>
    targetWords.some((word) => word === token || word.startsWith(token))
  );
}

/**
 * Computes a deterministic priority tier (lower is higher priority):
 * 0: Exact normalized calculator title
 * 1: Exact alias or abbreviation
 * 2: Calculator title prefix
 * 3: Title word matches
 * 4: Keyword and synonym matches
 * 5: Category and subcategory matches
 * 6: Fuzzy matches
 */
export function getMatchTier(query: string, item: SearchableCalculator): number {
  const q = normalizeQuery(query);
  if (!q) {
    return 6;
  }

  const { name, slug, categoryName, subcategory, aliases, terms } = item._norm;
  if (name === q) {
    return 0;
  }

  if (aliases.some((alias) => alias === q)) {
    return 1;
  }

  if (name.startsWith(q)) {
    return 2;
  }

  const queryTokens = tokenizeQuery(q);
  if (name.includes(q) || hasAllQueryTokens(name, queryTokens)) {
    return 3;
  }

  if (
    terms.some((term) => term === q || term.includes(q) || hasAllQueryTokens(term, queryTokens)) ||
    aliases.some((alias) => alias.includes(q) || hasAllQueryTokens(alias, queryTokens)) ||
    slug.includes(q)
  ) {
    return 4;
  }

  const categoryText = `${categoryName} ${subcategory}`;
  if (
    categoryName.includes(q) ||
    subcategory.includes(q) ||
    hasAllQueryTokens(categoryText, queryTokens)
  ) {
    return 5;
  }

  return 6;
}

export function rankSearchResults(
  query: string,
  candidates: readonly RankedSearchCandidate[],
  limit = 8
): SearchableCalculator[] {
  const seen = new Set<string>();
  const deduped: RankedSearchCandidate[] = [];

  for (const candidate of candidates) {
    if (!seen.has(candidate.item.id)) {
      seen.add(candidate.item.id);
      deduped.push(candidate);
    }
  }

  return deduped
    .sort((a, b) => {
      const tierDiff = getMatchTier(query, a.item) - getMatchTier(query, b.item);
      if (tierDiff !== 0) {
        return tierDiff;
      }
      const scoreA = a.fuseScore ?? 1;
      const scoreB = b.fuseScore ?? 1;
      if (scoreA !== scoreB) {
        return scoreA - scoreB;
      }
      if (a.item.popular !== b.item.popular) {
        return a.item.popular ? -1 : 1;
      }
      return a.item.name.localeCompare(b.item.name);
    })
    .slice(0, limit)
    .map((entry) => entry.item);
}
