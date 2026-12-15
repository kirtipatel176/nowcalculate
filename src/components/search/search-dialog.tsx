"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { SearchInput } from "@/components/search/search-input";
import { SearchResults } from "@/components/search/search-results";
import { createSearchEngine, getSharedSearchEngine } from "@/lib/search/search-engine";
import type { SearchableCalculator } from "@/lib/search/search-index";
import { getRecentCalculatorIds, recordRecentCalculatorId } from "@/lib/storage/browser-storage";
import type { CalculatorDefinition } from "@/types/calculator";

interface SearchDialogProps {
  isOpen: boolean;
  onClose: () => void;
  calculators?: readonly CalculatorDefinition[];
}

export function SearchDialog({ isOpen, onClose, calculators }: SearchDialogProps) {
  const router = useRouter();
  const engine = useMemo(
    () => (calculators ? createSearchEngine(calculators) : getSharedSearchEngine()),
    [calculators]
  );
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchableCalculator[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isSearching, setIsSearching] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestions = useMemo(() => {
    if (!isOpen) {
      return [];
    }
    const recentIds = getRecentCalculatorIds();
    return engine.getSuggestions(recentIds, 6);
  }, [isOpen, engine]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!isOpen || !trimmed) {
      return;
    }

    let cancelled = false;

    engine.search(trimmed, 8).then((matches) => {
      if (!cancelled) {
        setSearchResults(matches);
        setSelectedIndex(0);
        setIsSearching(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [isOpen, query, engine]);

  const trimmedQuery = query.trim();
  const results = trimmedQuery ? searchResults : suggestions;
  const activeIndex = results.length > 0 ? Math.min(selectedIndex, results.length - 1) : 0;

  function handleQueryChange(nextQuery: string) {
    setQuery(nextQuery);
    setSelectedIndex(0);
    setIsSearching(Boolean(nextQuery.trim()));
  }

  function handleSelect(item: SearchableCalculator) {
    recordRecentCalculatorId(item.id);
    setQuery("");
    setIsSearching(false);
    onClose();
  }

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (results.length > 0) {
        setSelectedIndex((prev) => (prev + 1) % results.length);
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (results.length > 0) {
        setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
      }
    } else if (event.key === "Enter" && results[activeIndex]) {
      event.preventDefault();
      const target = results[activeIndex];
      handleSelect(target);
      router.push(target.href);
    }
  }

  function handleDialogKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab" || !dialogRef.current) {
      return;
    }

    const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length === 0) {
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  if (!isOpen) {
    return null;
  }

  const activeResult = results[activeIndex];
  const activeDescendantId = activeResult ? `search-result-${activeResult.id}` : undefined;
  const announcement = isSearching
    ? "Searching calculators"
    : results.length > 0
      ? `${results.length} calculator results available`
      : "No matching calculators found";

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/35 p-0 sm:p-4 sm:pt-16"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        id="universal-search-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="universal-search-title"
        onKeyDown={handleDialogKeyDown}
        className="flex h-full w-full flex-col bg-[var(--color-surface)] sm:h-auto sm:max-w-[640px] sm:rounded-[12px] sm:border sm:border-[var(--color-border)]"
      >
        <div className="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-2.5 sm:border-0 sm:p-0">
          <h2
            id="universal-search-title"
            className="text-[16px] font-semibold text-[var(--color-text-primary)] sm:sr-only"
          >
            Search 500tools
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] text-[var(--color-text-secondary)] hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)] sm:hidden"
          >
            <X size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <SearchInput
          ref={inputRef}
          value={query}
          onChange={handleQueryChange}
          onClear={() => {
            handleQueryChange("");
            inputRef.current?.focus();
          }}
          onKeyDown={handleInputKeyDown}
          activeDescendantId={activeDescendantId}
        />

        <SearchResults
          query={query}
          results={results}
          selectedIndex={activeIndex}
          isSearching={Boolean(trimmedQuery) && isSearching}
          hasPublishedCalculators={engine.getCount() > 0}
          onSelect={handleSelect}
          onHoverIndex={setSelectedIndex}
        />

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] px-4 py-2.5 text-[12px] text-[var(--color-text-secondary)] sm:mt-0">
          <span>Use ↑ and ↓ to navigate, Enter to open, Esc to close</span>
          <span className="tabular-nums">{engine.getCount()} published</span>
        </div>

        <div className="sr-only" aria-live="polite">
          {announcement}
        </div>
      </div>
    </div>
  );
}
