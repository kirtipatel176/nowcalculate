"use client";

import { forwardRef } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchTriggerProps {
  isOpen: boolean;
  onClick: () => void;
  className?: string;
}

export const SearchTrigger = forwardRef<HTMLButtonElement, SearchTriggerProps>(
  function SearchTrigger({ isOpen, onClick, className }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        aria-label="Search calculators"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls="universal-search-dialog"
        className={cn(
          "inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] text-[var(--color-text-primary)] transition-colors duration-150 hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)]",
          className
        )}
      >
        <Search size={20} strokeWidth={2} aria-hidden="true" />
      </button>
    );
  }
);
