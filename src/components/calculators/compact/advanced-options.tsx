"use client";

import type { ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { ParameterIcon } from "@/config/parameter-icons";

interface AdvancedOptionsProps {
  isOpen: boolean;
  onToggle: () => void;
  hasActiveOverrides?: boolean;
  children: ReactNode;
}

export function AdvancedOptions({
  isOpen,
  onToggle,
  hasActiveOverrides = false,
  children,
}: AdvancedOptionsProps) {
  return (
    <div className="border-t border-[var(--color-border)] pt-2.5">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className="flex min-h-[44px] w-full items-center justify-between rounded-[8px] px-2.5 py-2 text-[14px] font-medium text-[var(--color-text-primary)] transition-colors duration-150 hover:bg-[var(--color-bg-page)]"
      >
        <span className="flex items-center gap-2">
          <ParameterIcon id="advancedOptions" size={17} />
          <span>Advanced options</span>
          {hasActiveOverrides ? (
            <span className="rounded-[6px] bg-[var(--color-selected-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-primary)]">
              Active
            </span>
          ) : null}
        </span>
        {isOpen ? (
          <ChevronUp size={17} className="text-[var(--color-text-secondary)]" aria-hidden="true" />
        ) : (
          <ChevronDown
            size={17}
            className="text-[var(--color-text-secondary)]"
            aria-hidden="true"
          />
        )}
      </button>

      {isOpen ? <div className="mt-2.5 space-y-3">{children}</div> : null}
    </div>
  );
}
