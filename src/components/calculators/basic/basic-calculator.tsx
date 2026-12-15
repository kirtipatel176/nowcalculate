"use client";

import { useReducer, useState } from "react";
import Link from "next/link";
import { Calculator, History } from "lucide-react";
import {
  getBasicDisplayString,
  INITIAL_BASIC_STATE,
  reduceBasicCalcState,
} from "@/calculators/mathematics/basic/state-machine";
import { CalculatorDisplay } from "@/components/calculators/basic/calculator-display";
import { CalculatorKeypad } from "@/components/calculators/basic/calculator-keypad";

export function BasicCalculator({ showScientificLink = true }: { showScientificLink?: boolean }) {
  const [state, dispatch] = useReducer(reduceBasicCalcState, INITIAL_BASIC_STATE);
  const [showHistory, setShowHistory] = useState(false);

  function handlePress(id: string) {
    if (/^[0-9]$/.test(id)) {
      dispatch({ type: "digit", digit: id });
    } else if (id === "dot") {
      dispatch({ type: "dot" });
    } else if (id === "sign") {
      dispatch({ type: "sign" });
    } else if (id === "backspace") {
      dispatch({ type: "backspace" });
    } else if (id === "ac") {
      dispatch({ type: "allClear" });
    } else if (id === "percent") {
      dispatch({ type: "percent" });
    } else if (id === "equals") {
      dispatch({ type: "equals" });
    } else if (id === "add") {
      dispatch({ type: "operator", operator: "+" });
    } else if (id === "subtract") {
      dispatch({ type: "operator", operator: "-" });
    } else if (id === "multiply") {
      dispatch({ type: "operator", operator: "*" });
    } else if (id === "divide") {
      dispatch({ type: "operator", operator: "/" });
    } else if (id === "mc") {
      dispatch({ type: "memoryClear" });
    } else if (id === "mr") {
      dispatch({ type: "memoryRecall" });
    } else if (id === "mplus") {
      dispatch({ type: "memoryAdd" });
    } else if (id === "mminus") {
      dispatch({ type: "memorySubtract" });
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    const key = event.key;
    if (key >= "0" && key <= "9") {
      event.preventDefault();
      handlePress(key);
    } else if (key === ".") {
      event.preventDefault();
      handlePress("dot");
    } else if (key === "+") {
      event.preventDefault();
      handlePress("add");
    } else if (key === "-") {
      event.preventDefault();
      handlePress("subtract");
    } else if (key === "*") {
      event.preventDefault();
      handlePress("multiply");
    } else if (key === "/") {
      event.preventDefault();
      handlePress("divide");
    } else if (key === "%") {
      event.preventDefault();
      handlePress("percent");
    } else if (key === "Enter" || key === "=") {
      if (event.target instanceof HTMLAnchorElement || event.target instanceof HTMLButtonElement) {
        return;
      }
      event.preventDefault();
      handlePress("equals");
    } else if (key === "Backspace") {
      event.preventDefault();
      handlePress("backspace");
    } else if (key === "Escape") {
      event.preventDefault();
      handlePress("ac");
    } else if (key === "Delete") {
      event.preventDefault();
      dispatch({ type: "clearEntry" });
    }
  }

  const displayValue = getBasicDisplayString(state);

  return (
    <div
      tabIndex={0}
      aria-label="Basic calculator workspace"
      onKeyDown={handleKeyDown}
      className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 md:p-5 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#DC2626] text-white"
          >
            <Calculator size={20} strokeWidth={2} />
          </span>
          <div>
            <h2 className="type-h3">Basic Calculator</h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {state.hasMemory ? (
            <span className="rounded bg-[var(--color-selected-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-primary)] tabular-nums">
              M: {state.memory}
            </span>
          ) : null}
          {state.history.length > 0 ? (
            <button
              type="button"
              onClick={() => setShowHistory((prev) => !prev)}
              aria-expanded={showHistory}
              aria-label="Toggle session calculation history"
              className="inline-flex min-h-[34px] items-center gap-1 rounded-[6px] border border-[var(--color-border)] px-2 text-[12px] font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              <History size={14} strokeWidth={2} aria-hidden="true" />
              <span>{state.history.length}</span>
            </button>
          ) : null}
          {showScientificLink ? (
            <Link
              href="/calculators/mathematics/scientific-calculator"
              className="text-[13px] font-medium text-[var(--color-primary)] hover:underline"
            >
              Scientific
            </Link>
          ) : null}
        </div>
      </div>

      <div className="space-y-2.5">
        <CalculatorDisplay
          expression={state.expressionLine}
          displayValue={displayValue}
          error={state.error}
        />
        <CalculatorKeypad onPress={handlePress} hasMemory={state.hasMemory} />

        {showHistory && state.history.length > 0 ? (
          <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-2.5">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
              Session History
            </p>
            <ul className="max-h-[140px] space-y-1 overflow-y-auto text-[12px] tabular-nums">
              {state.history.map((item, idx) => (
                <li key={idx} className="flex items-center justify-between gap-2">
                  <span className="text-[var(--color-text-secondary)]">{item.expression}</span>
                  <span className="font-semibold text-[var(--color-text-primary)]">
                    = {item.result}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
