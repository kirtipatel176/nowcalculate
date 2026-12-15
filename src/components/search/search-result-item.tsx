"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getToolIconEntry } from "@/config/icons";
import type { SearchableCalculator } from "@/lib/search/search-index";
import { cn } from "@/lib/utils";

interface SearchResultItemProps {
  item: SearchableCalculator;
  isSelected: boolean;
  onSelect: (item: SearchableCalculator) => void;
  onHover: () => void;
}

export function SearchResultItem({ item, isSelected, onSelect, onHover }: SearchResultItemProps) {
  const iconEntry = getToolIconEntry(item.icon);
  const IconComponent = iconEntry.icon;

  return (
    <li
      id={`search-result-${item.id}`}
      role="option"
      aria-selected={isSelected}
      onMouseEnter={onHover}
    >
      <Link
        href={item.href}
        onClick={() => onSelect(item)}
        className={cn(
          "flex min-h-[48px] items-center justify-between gap-3 rounded-[10px] px-3 py-2 transition-colors duration-150",
          isSelected
            ? "bg-[var(--color-selected-bg)] text-[var(--color-primary)]"
            : "text-[var(--color-text-primary)] hover:bg-[var(--color-selected-bg)]"
        )}
      >
        <span className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            style={{ backgroundColor: item.iconColor }}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] text-white"
          >
            <IconComponent size={18} strokeWidth={2} />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[15px] font-medium">{item.name}</span>
            <span className="block truncate text-[13px] text-[var(--color-text-secondary)]">
              {item.categoryName}
            </span>
          </span>
        </span>
        <ChevronRight
          size={16}
          strokeWidth={2}
          aria-hidden="true"
          className="shrink-0 text-[var(--color-text-secondary)]"
        />
      </Link>
    </li>
  );
}
