import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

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
  return (
    <section
      aria-label="Calculator workspace"
      className={cn(
        "rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 md:p-5",
        className
      )}
    >
      {toolbar ? (
        <div className="mb-3 border-b border-[var(--color-border)] pb-3 md:mb-4">{toolbar}</div>
      ) : null}

      {mobileSummary ? <div className="mb-3 lg:hidden">{mobileSummary}</div> : null}

      <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
        <div className="min-w-0 space-y-3 md:space-y-4">{inputs}</div>
        <div className="min-w-0 space-y-3 border-t border-[var(--color-border)] pt-3.5 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
          {results}
        </div>
      </div>
    </section>
  );
}
