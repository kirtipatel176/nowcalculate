import Link from "next/link";
import type { AvailablePopularSearch } from "@/config/search";

interface PopularSearchesProps {
  items: readonly AvailablePopularSearch[];
}

export function PopularSearches({ items }: PopularSearchesProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label="Popular searches"
      className="mt-3 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-[13px] md:text-[14px]"
    >
      <span className="mr-1 text-[var(--color-text-secondary)]">Popular:</span>
      {items.map((item) => (
        <Link
          key={item.id}
          href={item.href}
          className="inline-flex min-h-[44px] items-center rounded-[8px] px-2.5 text-[var(--color-text-primary)] underline-offset-4 transition-colors duration-150 hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)] hover:underline"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
