"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { Bookmark, Globe } from "lucide-react";
import dynamic from "next/dynamic";
import { SearchTrigger } from "@/components/search/search-trigger";
import { getPublishedLanguages, NAVIGATION_ITEMS } from "@/config/navigation";
import { useSearchShortcut } from "@/hooks/use-search-shortcut";

const SearchDialog = dynamic(() =>
  import("@/components/search/search-dialog").then((m) => m.SearchDialog)
);

export function HeaderActions() {
  const [searchOpen, setSearchOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const openSearch = useCallback(() => {
    setSearchOpen(true);
  }, []);

  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  }, []);

  useSearchShortcut({
    isOpen: searchOpen,
    onOpen: openSearch,
    onClose: closeSearch,
  });

  const favoritesPublished = NAVIGATION_ITEMS.some(
    (item) => item.id === "favorites" && item.status === "published"
  );
  const languages = getPublishedLanguages();

  return (
    <div className="flex items-center gap-2">
      <SearchTrigger ref={triggerRef} isOpen={searchOpen} onClick={openSearch} />

      {favoritesPublished ? (
        <Link
          href="/favorites"
          aria-label="Saved calculators"
          className="hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] text-[var(--color-text-primary)] transition-colors duration-150 hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)] sm:inline-flex"
        >
          <Bookmark size={20} strokeWidth={2} aria-hidden="true" />
        </Link>
      ) : null}

      {languages.length > 1 ? (
        <button
          type="button"
          aria-label="Select language"
          className="hidden min-h-[44px] items-center gap-1.5 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[14px] font-medium text-[var(--color-text-primary)] transition-colors duration-150 hover:border-[var(--color-primary)] hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)] sm:inline-flex"
        >
          <Globe size={18} strokeWidth={2} aria-hidden="true" />
          <span>EN</span>
        </button>
      ) : null}

      {searchOpen && <SearchDialog isOpen onClose={closeSearch} />}
    </div>
  );
}
