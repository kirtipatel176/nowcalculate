"use client";

import { useHydrated } from "@/hooks/use-hydrated";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const workspaceFrame =
  "rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 md:p-5";

export const workspaceGrid =
  "grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start";

interface CalculatorWorkspaceProps {
  toolbar?: ReactNode;
  mobileSummary?: ReactNode;
  inputs: ReactNode;
  results: ReactNode;
  className?: string;
}

export function CalculatorWorkspace({
  toolbar,
  mobileSummary,
  inputs,
  results,
  className,
}: CalculatorWorkspaceProps) {
  const hydrated = useHydrated();
  return (
    <section aria-label="Calculator workspace" className={cn(workspaceFrame, className)}>
      <fieldset disabled={!hydrated} className="min-w-0">
        {toolbar ? (
          <div className="mb-3 border-b border-[var(--color-border)] pb-3 md:mb-4">{toolbar}</div>
        ) : null}

        {mobileSummary ? <div className="mb-3 lg:hidden">{mobileSummary}</div> : null}

        <div className={workspaceGrid}>
          <div className="min-w-0 space-y-3 md:space-y-4">{inputs}</div>
          <div className="min-w-0 space-y-3 border-t border-[var(--color-border)] pt-3.5 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
            {results}
          </div>
        </div>
      </fieldset>
    </section>
  );
}
