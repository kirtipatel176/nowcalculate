"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { SEARCH_CONFIG } from "@/config/search";
import {
  createSearchEngine,
  getSharedSearchEngine,
  type SearchEngine,
} from "@/lib/search/search-engine";
import type { SearchableCalculator } from "@/lib/search/search-index";
import { getRecentCalculatorIds } from "@/lib/storage/browser-storage";
import type { CalculatorDefinition } from "@/types/calculator";

interface UseCalculatorSearchOptions {
  calculators?: readonly CalculatorDefinition[];
  initialQuery?: string;
  limit?: number;
  debounceMs?: number;
}

export interface UseCalculatorSearchResult {
  engine: SearchEngine;
  query: string;
  setQuery: (value: string) => void;
  results: SearchableCalculator[];
  suggestions: SearchableCalculator[];
  isSearching: boolean;
  hasError: boolean;
  hasPublishedCalculators: boolean;
}

export function useCalculatorSearch({
  calculators,
  initialQuery = "",
  limit = SEARCH_CONFIG.maxAutocompleteResults,
  debounceMs = SEARCH_CONFIG.debounceMs,
}: UseCalculatorSearchOptions = {}): UseCalculatorSearchResult {
  const engine = useMemo(
    () => (calculators ? createSearchEngine(calculators) : getSharedSearchEngine()),
    [calculators]
  );

  const [query, setQueryState] = useState(initialQuery);
  const [prevInitialQuery, setPrevInitialQuery] = useState(initialQuery);
  const [searchState, setSearchState] = useState<{
    resolvedQuery: string;
    results: SearchableCalculator[];
    hasError: boolean;
  }>({
    resolvedQuery: "",
    results: [],
    hasError: false,
  });

  if (initialQuery !== prevInitialQuery) {
    setPrevInitialQuery(initialQuery);
    setQueryState(initialQuery);
  }

  const suggestions = useMemo(() => {
    const recentIds = getRecentCalculatorIds();
    return engine.getSuggestions(recentIds, SEARCH_CONFIG.maxDefaultSuggestions);
  }, [engine]);

  const trimmed = query.trim();

  useEffect(() => {
    if (!trimmed) {
      return;
    }

    let cancelled = false;

    const runSearch = () => {
      engine
        .search(trimmed, limit)
        .then((matches) => {
          if (!cancelled) {
            setSearchState({
              resolvedQuery: trimmed,
              results: matches,
              hasError: false,
            });
          }
        })
        .catch(() => {
          if (!cancelled) {
            setSearchState({
              resolvedQuery: trimmed,
              results: [],
              hasError: true,
            });
          }
        });
    };

    if (debounceMs <= 0) {
      runSearch();
      return () => {
        cancelled = true;
      };
    }

    const timer = window.setTimeout(runSearch, debounceMs);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [trimmed, engine, limit, debounceMs]);

  const setQuery = useCallback((value: string) => {
    setQueryState(value);
  }, []);

  const isSearching = Boolean(trimmed) && searchState.resolvedQuery !== trimmed;
  const results = trimmed && searchState.resolvedQuery === trimmed ? searchState.results : [];
  const hasError = trimmed && searchState.resolvedQuery === trimmed ? searchState.hasError : false;

  return {
    engine,
    query,
    setQuery,
    results,
    suggestions,
    isSearching,
    hasError,
    hasPublishedCalculators: engine.getCount() > 0,
  };
}
