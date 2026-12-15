"use client";

import { cn } from "@/lib/utils";

export type KeypadKeyKind = "memory" | "number" | "operator" | "clear" | "equals";

export interface KeypadButtonDef {
  id: string;
  label: string;
  ariaLabel: string;
  kind: KeypadKeyKind;
}

const KEYPAD_BUTTONS: readonly KeypadButtonDef[] = [
  { id: "mc", label: "MC", ariaLabel: "Memory clear", kind: "memory" },
  { id: "mr", label: "MR", ariaLabel: "Memory recall", kind: "memory" },
  { id: "mplus", label: "M+", ariaLabel: "Memory add", kind: "memory" },
  { id: "mminus", label: "M−", ariaLabel: "Memory subtract", kind: "memory" },
  { id: "ac", label: "AC", ariaLabel: "All clear", kind: "clear" },
  { id: "sign", label: "±", ariaLabel: "Toggle positive or negative sign", kind: "operator" },
  { id: "percent", label: "%", ariaLabel: "Percentage", kind: "operator" },
  { id: "divide", label: "÷", ariaLabel: "Divide", kind: "operator" },
  { id: "7", label: "7", ariaLabel: "7", kind: "number" },
  { id: "8", label: "8", ariaLabel: "8", kind: "number" },
  { id: "9", label: "9", ariaLabel: "9", kind: "number" },
  { id: "multiply", label: "×", ariaLabel: "Multiply", kind: "operator" },
  { id: "4", label: "4", ariaLabel: "4", kind: "number" },
  { id: "5", label: "5", ariaLabel: "5", kind: "number" },
  { id: "6", label: "6", ariaLabel: "6", kind: "number" },
  { id: "subtract", label: "−", ariaLabel: "Subtract", kind: "operator" },
  { id: "1", label: "1", ariaLabel: "1", kind: "number" },
  { id: "2", label: "2", ariaLabel: "2", kind: "number" },
  { id: "3", label: "3", ariaLabel: "3", kind: "number" },
  { id: "add", label: "+", ariaLabel: "Add", kind: "operator" },
  { id: "backspace", label: "DEL", ariaLabel: "Backspace", kind: "number" },
  { id: "0", label: "0", ariaLabel: "0", kind: "number" },
  { id: "dot", label: ".", ariaLabel: "Decimal point", kind: "number" },
  { id: "equals", label: "=", ariaLabel: "Equals", kind: "equals" },
];

interface CalculatorKeypadProps {
  onPress: (id: string) => void;
  hasMemory?: boolean;
}

export function CalculatorKeypad({ onPress, hasMemory = false }: CalculatorKeypadProps) {
  return (
    <div role="group" aria-label="Calculator keypad" className="grid grid-cols-4 gap-2">
      {KEYPAD_BUTTONS.map((btn) => (
        <button
          key={btn.id}
          type="button"
          aria-label={btn.ariaLabel}
          onClick={() => onPress(btn.id)}
          className={cn(
            "inline-flex items-center justify-center rounded-[8px] font-medium transition-colors duration-150 select-none active:opacity-90",
            btn.kind === "memory"
              ? "min-h-[38px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[13px] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
              : "min-h-[48px] text-[18px]",
            btn.id === "mr" &&
              hasMemory &&
              "border-[var(--color-primary)] bg-[var(--color-selected-bg)] text-[var(--color-primary)]",
            btn.kind === "number" &&
              "border border-[var(--color-border)] bg-[var(--color-bg-page)] text-[var(--color-text-primary)] hover:bg-[#E7E9F2]",
            btn.kind === "operator" &&
              "bg-[var(--color-selected-bg)] text-[var(--color-primary)] hover:bg-[#DCE7FF]",
            btn.kind === "clear" &&
              "bg-[var(--color-error-light)] text-[var(--color-error)] hover:bg-[#FECACA]",
            btn.kind === "equals" &&
              "bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)]"
          )}
        >
          {btn.label}
        </button>
      ))}
    </div>
  );
}
