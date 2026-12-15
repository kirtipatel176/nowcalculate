"use client";

import { useState } from "react";
import { Check, Copy, Delete, History } from "lucide-react";
import { evaluateScientific, type AngleMode } from "@/calculators/mathematics/scientific/engine";
import { ErrorMessage } from "@/components/shared/error-message";
import { cn } from "@/lib/utils";

interface SciKeyDef {
  id: string;
  label: string;
  shiftLabel?: string;
  insert: string;
  shiftInsert?: string;
  variant: "func" | "num" | "op" | "shift" | "danger" | "equals";
}

const SCIENTIFIC_KEYPAD: readonly SciKeyDef[][] = [
  [
    { id: "shift", label: "2nd", insert: "", variant: "shift" },
    { id: "mc", label: "MC", shiftLabel: "STO", insert: "", variant: "func" },
    { id: "mr", label: "MR", shiftLabel: "RCL", insert: "", variant: "func" },
    { id: "mplus", label: "M+", insert: "", variant: "func" },
    { id: "mminus", label: "M−", insert: "", variant: "func" },
  ],
  [
    {
      id: "sin",
      label: "sin",
      shiftLabel: "asin",
      insert: "sin(",
      shiftInsert: "asin(",
      variant: "func",
    },
    {
      id: "cos",
      label: "cos",
      shiftLabel: "acos",
      insert: "cos(",
      shiftInsert: "acos(",
      variant: "func",
    },
    {
      id: "tan",
      label: "tan",
      shiftLabel: "atan",
      insert: "tan(",
      shiftInsert: "atan(",
      variant: "func",
    },
    {
      id: "ln",
      label: "ln",
      shiftLabel: "e^x",
      insert: "ln(",
      shiftInsert: "exp(",
      variant: "func",
    },
    {
      id: "log",
      label: "log",
      shiftLabel: "10^x",
      insert: "log(",
      shiftInsert: "pow10(",
      variant: "func",
    },
  ],
  [
    {
      id: "sinh",
      label: "sinh",
      shiftLabel: "asinh",
      insert: "sinh(",
      shiftInsert: "asinh(",
      variant: "func",
    },
    {
      id: "cosh",
      label: "cosh",
      shiftLabel: "acosh",
      insert: "cosh(",
      shiftInsert: "acosh(",
      variant: "func",
    },
    {
      id: "tanh",
      label: "tanh",
      shiftLabel: "atanh",
      insert: "tanh(",
      shiftInsert: "atanh(",
      variant: "func",
    },
    { id: "npr", label: "nPr", shiftLabel: "nCr", insert: "P", shiftInsert: "C", variant: "func" },
    {
      id: "mod",
      label: "mod",
      shiftLabel: "|x|",
      insert: " mod ",
      shiftInsert: "abs(",
      variant: "func",
    },
  ],
  [
    {
      id: "sqrt",
      label: "√",
      shiftLabel: "∛",
      insert: "sqrt(",
      shiftInsert: "cbrt(",
      variant: "func",
    },
    { id: "pow", label: "x^y", shiftLabel: "x²", insert: "^", shiftInsert: "^2", variant: "func" },
    {
      id: "fact",
      label: "n!",
      shiftLabel: "1/x",
      insert: "!",
      shiftInsert: "^(-1)",
      variant: "func",
    },
    { id: "lparen", label: "(", insert: "(", variant: "func" },
    { id: "rparen", label: ")", insert: ")", variant: "func" },
  ],
  [
    { id: "7", label: "7", insert: "7", variant: "num" },
    { id: "8", label: "8", insert: "8", variant: "num" },
    { id: "9", label: "9", insert: "9", variant: "num" },
    { id: "back", label: "DEL", insert: "", variant: "danger" },
    { id: "ac", label: "AC", insert: "", variant: "danger" },
  ],
  [
    { id: "4", label: "4", insert: "4", variant: "num" },
    { id: "5", label: "5", insert: "5", variant: "num" },
    { id: "6", label: "6", insert: "6", variant: "num" },
    { id: "mul", label: "×", insert: " * ", variant: "op" },
    { id: "div", label: "÷", insert: " / ", variant: "op" },
  ],
  [
    { id: "1", label: "1", insert: "1", variant: "num" },
    { id: "2", label: "2", insert: "2", variant: "num" },
    { id: "3", label: "3", insert: "3", variant: "num" },
    { id: "add", label: "+", insert: " + ", variant: "op" },
    { id: "sub", label: "−", insert: " - ", variant: "op" },
  ],
  [
    { id: "0", label: "0", insert: "0", variant: "num" },
    { id: "dot", label: ".", insert: ".", variant: "num" },
    { id: "pi", label: "π", shiftLabel: "e", insert: "pi", shiftInsert: "e", variant: "func" },
    { id: "ans", label: "ANS", insert: "", variant: "func" },
    { id: "equals", label: "=", insert: "", variant: "equals" },
  ],
];

const VARIANT_CLASSES: Record<SciKeyDef["variant"], string> = {
  num: "bg-[#F3F4F6] text-[#111827] hover:bg-white border-[#D1D5DB] font-semibold",
  func: "bg-[#2C323D] text-[#E2E8F0] hover:bg-[#38404E] border-[#3C4454]",
  op: "bg-[#2E3F5C] text-[#DBEAFE] hover:bg-[#394E72] border-[#3F557B]",
  shift: "bg-[#D97706] text-[#111827] hover:bg-[#F59E0B] border-[#B45309] font-semibold",
  danger: "bg-[#B91C1C] text-white hover:bg-[#DC2626] border-[#991B1B]",
  equals:
    "bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] border-[var(--color-primary)]",
};

interface SciHistoryEntry {
  expr: string;
  result: string;
  mode: AngleMode;
}

export function ScientificCalculator() {
  const [expr, setExpr] = useState("sin(30) + sqrt(16)");
  const [angleMode, setAngleMode] = useState<AngleMode>("deg");
  const [shiftActive, setShiftActive] = useState(false);
  const [showFraction, setShowFraction] = useState(false);
  const [memory, setMemory] = useState<number | null>(null);
  const [lastAnswer, setLastAnswer] = useState<string>("4.5");
  const [committedResult, setCommittedResult] = useState<string | null>("4.5");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<SciHistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const liveEvaluation = expr.trim() ? evaluateScientific(expr, angleMode) : null;
  const activeDisplayValue =
    committedResult ??
    (liveEvaluation?.ok
      ? showFraction && liveEvaluation.fractionFormatted
        ? liveEvaluation.fractionFormatted
        : liveEvaluation.formatted
      : "—");

  function evaluateNow(sourceExpr: string, mode: AngleMode) {
    const res = evaluateScientific(sourceExpr, mode);
    if (res.ok) {
      const displayText =
        showFraction && res.fractionFormatted ? res.fractionFormatted : res.formatted;
      setCommittedResult(displayText);
      setLastAnswer(res.formatted);
      setErrorMsg(null);
      setHistory((prev) => [{ expr: sourceExpr, result: displayText, mode }, ...prev.slice(0, 19)]);
      return res.value;
    }
    setCommittedResult(null);
    setErrorMsg(res.error);
    return null;
  }

  function handleModeChange(mode: AngleMode) {
    setAngleMode(mode);
    if (expr.trim()) {
      const res = evaluateScientific(expr, mode);
      if (res.ok) {
        setCommittedResult(
          showFraction && res.fractionFormatted ? res.fractionFormatted : res.formatted
        );
        setLastAnswer(res.formatted);
        setErrorMsg(null);
      } else {
        setCommittedResult(null);
        setErrorMsg(res.error);
      }
    }
  }

  function handleKeyPress(keyDef: SciKeyDef) {
    if (keyDef.id === "shift") {
      setShiftActive((prev) => !prev);
      return;
    }
    if (keyDef.id === "ac") {
      setExpr("");
      setCommittedResult("0");
      setErrorMsg(null);
      return;
    }
    if (keyDef.id === "back") {
      setExpr((prev) => prev.slice(0, -1));
      setCommittedResult(null);
      setErrorMsg(null);
      return;
    }
    if (keyDef.id === "equals") {
      evaluateNow(expr, angleMode);
      return;
    }
    if (keyDef.id === "mc") {
      if (shiftActive) {
        // STO: store current evaluated value into memory
        const val = liveEvaluation?.ok ? liveEvaluation.value : Number(committedResult);
        if (Number.isFinite(val)) setMemory(val);
        setShiftActive(false);
      } else {
        setMemory(null);
      }
      return;
    }
    if (keyDef.id === "mr") {
      if (memory !== null) {
        setExpr((prev) => `${prev}${memory}`);
        setCommittedResult(null);
        setErrorMsg(null);
      }
      if (shiftActive) setShiftActive(false);
      return;
    }
    if (keyDef.id === "mplus" || keyDef.id === "mminus") {
      const currentVal = liveEvaluation?.ok ? liveEvaluation.value : Number(committedResult);
      if (Number.isFinite(currentVal)) {
        setMemory((prev) => (prev ?? 0) + (keyDef.id === "mplus" ? currentVal : -currentVal));
      }
      return;
    }
    if (keyDef.id === "ans") {
      setExpr((prev) => `${prev}${lastAnswer}`);
      setCommittedResult(null);
      setErrorMsg(null);
      return;
    }

    const tokenToInsert = shiftActive && keyDef.shiftInsert ? keyDef.shiftInsert : keyDef.insert;
    setExpr((prev) => `${prev}${tokenToInsert}`);
    setCommittedResult(null);
    setErrorMsg(null);
    if (shiftActive) {
      setShiftActive(false);
    }
  }

  async function handleCopy() {
    if (
      !activeDisplayValue ||
      activeDisplayValue === "—" ||
      typeof navigator === "undefined" ||
      !navigator.clipboard
    ) {
      return;
    }
    try {
      await navigator.clipboard.writeText(activeDisplayValue);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  const displayedError =
    errorMsg ?? (liveEvaluation && !liveEvaluation.ok ? liveEvaluation.error : null);

  return (
    <div className="mx-auto w-full max-w-[700px] rounded-[10px] border border-[#323844] bg-[#24282F] p-3.5 text-white sm:p-4">
      {/* Instrument header: angle mode + fraction toggle + status */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5" role="group" aria-label="Angle mode selector">
          {(["deg", "rad", "grad"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => handleModeChange(mode)}
              aria-pressed={angleMode === mode}
              className={cn(
                "min-h-[34px] rounded-[6px] border px-2.5 text-[12px] font-semibold uppercase tracking-wide transition-colors duration-150",
                angleMode === mode
                  ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                  : "border-[#3C4454] bg-[#2C323D] text-[#D1D5DB] hover:border-[#6B7280]"
              )}
            >
              {mode}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#D1D5DB]">
          <button
            type="button"
            onClick={() => {
              const nextFrac = !showFraction;
              setShowFraction(nextFrac);
              if (liveEvaluation?.ok) {
                setCommittedResult(
                  nextFrac && liveEvaluation.fractionFormatted
                    ? liveEvaluation.fractionFormatted
                    : liveEvaluation.formatted
                );
              }
            }}
            aria-pressed={showFraction}
            className={cn(
              "min-h-[28px] rounded border px-2 font-mono text-[11px]",
              showFraction
                ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                : "border-[#3C4454] bg-[#2C323D] text-[#D1D5DB]"
            )}
          >
            a/b
          </button>
          <span
            className={cn(
              "rounded px-1.5 py-0.5",
              shiftActive
                ? "bg-[#F59E0B] text-[#111827] font-semibold"
                : "bg-[#2C323D] text-[#9CA3AF]"
            )}
          >
            SHIFT
          </span>
          <span
            className={cn(
              "rounded px-1.5 py-0.5 tabular-nums",
              memory !== null ? "bg-[#2E3F5C] text-[#DBEAFE]" : "bg-[#2C323D] text-[#9CA3AF]"
            )}
          >
            {memory !== null ? `M: ${memory}` : "M: 0"}
          </span>
          {history.length > 0 ? (
            <button
              type="button"
              onClick={() => setShowHistory((prev) => !prev)}
              aria-expanded={showHistory}
              aria-label="Toggle scientific history"
              className="inline-flex min-h-[28px] items-center gap-1 rounded border border-[#3C4454] bg-[#2C323D] px-2 text-[#D1D5DB] hover:border-[#6B7280]"
            >
              <History size={12} strokeWidth={2} aria-hidden="true" />
              <span>{history.length}</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* LCD Readout (#DCE4D2) */}
      <div className="mb-3 rounded-[8px] border border-[#74816D] bg-[#DCE4D2] px-3 py-2.5 text-[#172116]">
        <div className="mb-1 flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#3F4D3B]">
          <span>
            {angleMode.toUpperCase()}
            {showFraction ? " · FRAC" : ""}
            {shiftActive ? " · 2ND" : ""}
            {memory !== null ? " · MEM" : ""}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? "Copied result" : "Copy result"}
            className="inline-flex min-h-[28px] items-center gap-1 rounded border border-[#96A48E] bg-[#CEDAC6] px-2 text-[11px] font-medium text-[#172116] hover:bg-[#C1D0B8]"
          >
            {copied ? <Check size={13} strokeWidth={2} /> : <Copy size={13} strokeWidth={2} />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>

        <label htmlFor="sci-expr" className="sr-only">
          Scientific mathematical expression
        </label>
        <input
          id="sci-expr"
          type="text"
          value={expr}
          onChange={(e) => {
            setExpr(e.target.value);
            setCommittedResult(null);
            setErrorMsg(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === "=") {
              e.preventDefault();
              evaluateNow(expr, angleMode);
            } else if (e.key === "Escape") {
              e.preventDefault();
              setExpr("");
              setCommittedResult("0");
              setErrorMsg(null);
            }
          }}
          placeholder="e.g. sin(30) + sqrt(16)"
          className="w-full border-none bg-transparent py-0.5 font-mono text-[14px] text-[#283526] placeholder:text-[#5B6857] focus:outline-none sm:text-[15px]"
        />

        <div
          aria-label="Scientific calculator result"
          aria-live="polite"
          className="mt-1 truncate text-right font-mono text-[26px] font-semibold leading-tight tracking-tight text-[#121911] tabular-nums sm:text-[32px]"
        >
          {activeDisplayValue}
        </div>
      </div>

      {displayedError ? (
        <div className="mb-3">
          <ErrorMessage message={displayedError} />
        </div>
      ) : null}

      {/* Physical Graphite 5-column Keypad with Secondary Function Sub-labels */}
      <div
        role="group"
        aria-label="Scientific calculator keypad"
        className="grid grid-cols-5 gap-1.5 sm:gap-2"
      >
        {SCIENTIFIC_KEYPAD.flat().map((keyDef) => {
          const primaryText = shiftActive && keyDef.shiftLabel ? keyDef.shiftLabel : keyDef.label;
          const isShiftPressed = keyDef.id === "shift" && shiftActive;

          return (
            <button
              key={keyDef.id}
              type="button"
              onClick={() => handleKeyPress(keyDef)}
              aria-pressed={keyDef.id === "shift" ? shiftActive : undefined}
              aria-label={
                keyDef.id === "back" ? "Backspace" : keyDef.id === "ac" ? "All Clear" : primaryText
              }
              className={cn(
                "relative flex min-h-[44px] flex-col items-center justify-center rounded-[7px] border px-1 py-1 text-[13px] font-medium transition-colors duration-100 select-none sm:text-[14px]",
                isShiftPressed
                  ? "border-[#FDE68A] bg-[#F59E0B] text-[#111827]"
                  : VARIANT_CLASSES[keyDef.variant]
              )}
            >
              {keyDef.shiftLabel && !shiftActive ? (
                <span className="text-[9px] leading-none text-[#FBBF24]">{keyDef.shiftLabel}</span>
              ) : null}
              <span className="leading-tight">
                {keyDef.id === "back" ? <Delete size={15} strokeWidth={2} /> : primaryText}
              </span>
            </button>
          );
        })}
      </div>

      {showHistory && history.length > 0 ? (
        <div className="mt-3 rounded-[8px] border border-[#3C4454] bg-[#1D2128] p-2.5 text-[12px]">
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#9CA3AF]">
            Session History
          </p>
          <ul className="max-h-[140px] space-y-1 overflow-y-auto tabular-nums">
            {history.map((item, idx) => (
              <li key={idx}>
                <button
                  type="button"
                  onClick={() => {
                    setExpr(item.expr);
                    setAngleMode(item.mode);
                    setCommittedResult(item.result);
                    setErrorMsg(null);
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded px-1.5 py-1 text-left hover:bg-[#2C323D]"
                >
                  <span className="truncate font-mono text-[#D1D5DB]">
                    [{item.mode.toUpperCase()}] {item.expr}
                  </span>
                  <span className="shrink-0 font-mono font-semibold text-white">
                    = {item.result}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
