"use client";

import { useEffect, useState } from "react";
import { useHydrated } from "@/hooks/use-hydrated";
import { Bookmark } from "lucide-react";
import {
  getFavoriteCalculatorIds,
  toggleFavoriteCalculatorId,
} from "@/lib/storage/browser-storage";
import { cn } from "@/lib/utils";

interface FavoriteButtonProps {
  calculatorId: string;
  calculatorName: string;
}

export function FavoriteButton({ calculatorId, calculatorName }: FavoriteButtonProps) {
  const hydrated = useHydrated();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setSaved(getFavoriteCalculatorIds().includes(calculatorId));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [calculatorId]);

  function handleToggle() {
    const updated = toggleFavoriteCalculatorId(calculatorId);
    setSaved(updated.includes(calculatorId));
  }

  return (
    <button
      type="button"
      disabled={!hydrated}
      aria-pressed={saved}
      onClick={handleToggle}
      aria-label={saved ? `Remove ${calculatorName} from saved` : `Save ${calculatorName}`}
      className={cn(
        "inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-[8px] border px-2.5 text-[13px] font-medium transition-colors duration-150 sm:px-3.5 sm:text-[14px]",
        saved
          ? "border-[var(--color-primary)] bg-[var(--color-selected-bg)] text-[var(--color-primary)]"
          : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
      )}
    >
      <Bookmark
        size={17}
        strokeWidth={2}
        aria-hidden="true"
        className={saved ? "fill-current" : ""}
      />
      <span className="hidden sm:inline">{saved ? "Saved" : "Save"}</span>
    </button>
  );
}
