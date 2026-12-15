import type { BinaryOperator } from "@/calculators/core/basic-calculator";
import { FinDecimal, formatPlainDecimal, type DecimalValue } from "@/lib/calculation/decimal";
import {
  applyBinaryOperation,
  computeContextualPercentOperand,
  formatHandheldDisplay,
} from "./engine";

export interface BasicHistoryEntry {
  expression: string;
  result: string;
}

export interface BasicCalcState {
  accumulator: string | null;
  pendingOperator: BinaryOperator | null;
  lastOperator: BinaryOperator | null;
  lastOperand: string | null;
  currentEntry: string;
  enteringNew: boolean;
  expressionLine: string;
  memory: string;
  hasMemory: boolean;
  error: string | null;
  history: BasicHistoryEntry[];
}

export const INITIAL_BASIC_STATE: BasicCalcState = {
  accumulator: null,
  pendingOperator: null,
  lastOperator: null,
  lastOperand: null,
  currentEntry: "0",
  enteringNew: true,
  expressionLine: "",
  memory: "0",
  hasMemory: false,
  error: null,
  history: [],
};

const OP_DISPLAY: Record<BinaryOperator, string> = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
};

export type BasicCalcAction =
  | { type: "digit"; digit: string }
  | { type: "dot" }
  | { type: "sign" }
  | { type: "backspace" }
  | { type: "clearEntry" }
  | { type: "allClear" }
  | { type: "operator"; operator: BinaryOperator }
  | { type: "percent" }
  | { type: "equals" }
  | { type: "memoryClear" }
  | { type: "memoryRecall" }
  | { type: "memoryAdd" }
  | { type: "memorySubtract" };

function safeDecimal(raw: string): DecimalValue | null {
  try {
    const dec = new FinDecimal(raw);
    return dec.isFinite() ? dec : null;
  } catch {
    return null;
  }
}

export function getBasicDisplayString(state: BasicCalcState): string {
  if (state.error) {
    return state.error;
  }
  if (state.currentEntry.endsWith(".")) {
    const intPart = state.currentEntry.slice(0, -1) || "0";
    return `${formatHandheldDisplay(intPart)}.`;
  }
  return formatHandheldDisplay(state.currentEntry);
}

export function reduceBasicCalcState(
  state: BasicCalcState,
  action: BasicCalcAction
): BasicCalcState {
  if (action.type === "allClear") {
    return {
      ...INITIAL_BASIC_STATE,
      memory: state.memory,
      hasMemory: state.hasMemory,
      history: state.history,
    };
  }

  if (action.type === "memoryClear") {
    return { ...state, memory: "0", hasMemory: false };
  }

  if (state.error) {
    if (action.type === "digit") {
      return {
        ...INITIAL_BASIC_STATE,
        memory: state.memory,
        hasMemory: state.hasMemory,
        history: state.history,
        currentEntry: action.digit,
        enteringNew: false,
      };
    }
    if (action.type === "dot") {
      return {
        ...INITIAL_BASIC_STATE,
        memory: state.memory,
        hasMemory: state.hasMemory,
        history: state.history,
        currentEntry: "0.",
        enteringNew: false,
      };
    }
    return state;
  }

  switch (action.type) {
    case "digit": {
      if (state.enteringNew) {
        return {
          ...state,
          currentEntry: action.digit,
          enteringNew: false,
        };
      }
      if (state.currentEntry.replace("-", "").replace(".", "").length >= 16) {
        return state;
      }
      const next =
        state.currentEntry === "0"
          ? action.digit
          : state.currentEntry === "-0"
            ? `-${action.digit}`
            : `${state.currentEntry}${action.digit}`;
      return { ...state, currentEntry: next };
    }

    case "dot": {
      if (state.enteringNew) {
        return { ...state, currentEntry: "0.", enteringNew: false };
      }
      if (state.currentEntry.includes(".")) {
        return state;
      }
      return { ...state, currentEntry: `${state.currentEntry}.` };
    }

    case "sign": {
      const dec = safeDecimal(state.currentEntry);
      if (!dec || dec.isZero()) {
        return { ...state, currentEntry: "0" };
      }
      const toggled = state.currentEntry.startsWith("-")
        ? state.currentEntry.slice(1)
        : `-${state.currentEntry}`;
      return { ...state, currentEntry: toggled, enteringNew: false };
    }

    case "backspace": {
      if (state.enteringNew) {
        return { ...state, currentEntry: "0" };
      }
      if (
        state.currentEntry.length <= 1 ||
        (state.currentEntry.length === 2 && state.currentEntry.startsWith("-"))
      ) {
        return { ...state, currentEntry: "0", enteringNew: true };
      }
      return { ...state, currentEntry: state.currentEntry.slice(0, -1) };
    }

    case "clearEntry": {
      return { ...state, currentEntry: "0", enteringNew: true };
    }

    case "memoryRecall": {
      if (!state.hasMemory) {
        return state;
      }
      return { ...state, currentEntry: state.memory, enteringNew: false };
    }

    case "memoryAdd":
    case "memorySubtract": {
      const current = safeDecimal(state.currentEntry);
      const mem = safeDecimal(state.memory);
      if (!current || !mem) {
        return state;
      }
      const nextMem = action.type === "memoryAdd" ? mem.plus(current) : mem.minus(current);
      return {
        ...state,
        memory: formatPlainDecimal(nextMem, 10),
        hasMemory: true,
        enteringNew: true,
      };
    }

    case "operator": {
      const opSymbol = OP_DISPLAY[action.operator];
      const currentDec = safeDecimal(state.currentEntry);
      if (!currentDec) {
        return { ...state, error: "Invalid expression." };
      }

      // If user presses operator consecutively without entering a new number, swap operator
      if (state.pendingOperator && state.enteringNew) {
        return {
          ...state,
          pendingOperator: action.operator,
          expressionLine: `${formatHandheldDisplay(state.accumulator ?? "0")} ${opSymbol}`,
        };
      }

      if (state.accumulator !== null && state.pendingOperator !== null) {
        const accDec = safeDecimal(state.accumulator);
        if (!accDec) {
          return { ...state, error: "Invalid expression." };
        }
        const evalRes = applyBinaryOperation(accDec, state.pendingOperator, currentDec);
        if (!evalRes.ok) {
          return { ...state, error: evalRes.error.message };
        }
        return {
          ...state,
          accumulator: evalRes.data.plain,
          currentEntry: evalRes.data.plain,
          pendingOperator: action.operator,
          lastOperator: null,
          lastOperand: null,
          enteringNew: true,
          expressionLine: `${evalRes.data.formatted} ${opSymbol}`,
        };
      }

      return {
        ...state,
        accumulator: formatPlainDecimal(currentDec, 10),
        pendingOperator: action.operator,
        lastOperator: null,
        lastOperand: null,
        enteringNew: true,
        expressionLine: `${formatHandheldDisplay(currentDec)} ${opSymbol}`,
      };
    }

    case "percent": {
      const currentDec = safeDecimal(state.currentEntry);
      if (!currentDec) {
        return state;
      }
      const baseDec = state.accumulator ? safeDecimal(state.accumulator) : null;
      const pctOperand = computeContextualPercentOperand(
        baseDec,
        state.pendingOperator,
        currentDec
      );
      const plain = formatPlainDecimal(pctOperand, 10);

      if (state.pendingOperator === null) {
        return {
          ...state,
          currentEntry: plain,
          enteringNew: true,
          expressionLine: `${formatHandheldDisplay(currentDec)}%`,
        };
      }

      return {
        ...state,
        currentEntry: plain,
        enteringNew: false,
      };
    }

    case "equals": {
      const currentDec = safeDecimal(state.currentEntry);
      if (!currentDec) {
        return state;
      }

      // Standard pending operation
      if (state.accumulator !== null && state.pendingOperator !== null) {
        const accDec = safeDecimal(state.accumulator);
        if (!accDec) {
          return state;
        }
        const evalRes = applyBinaryOperation(accDec, state.pendingOperator, currentDec);
        if (!evalRes.ok) {
          return { ...state, error: evalRes.error.message };
        }
        const exprText = `${formatHandheldDisplay(accDec)} ${OP_DISPLAY[state.pendingOperator]} ${formatHandheldDisplay(currentDec)}`;
        return {
          ...state,
          accumulator: null,
          pendingOperator: null,
          lastOperator: state.pendingOperator,
          lastOperand: formatPlainDecimal(currentDec, 10),
          currentEntry: evalRes.data.plain,
          enteringNew: true,
          expressionLine: `${exprText} =`,
          history: [
            { expression: exprText, result: evalRes.data.formatted },
            ...state.history.slice(0, 19),
          ],
        };
      }

      // Repeated equals: repeat lastOperator with lastOperand
      if (state.lastOperator !== null && state.lastOperand !== null) {
        const rhsDec = safeDecimal(state.lastOperand);
        if (!rhsDec) {
          return state;
        }
        const evalRes = applyBinaryOperation(currentDec, state.lastOperator, rhsDec);
        if (!evalRes.ok) {
          return { ...state, error: evalRes.error.message };
        }
        const exprText = `${formatHandheldDisplay(currentDec)} ${OP_DISPLAY[state.lastOperator]} ${formatHandheldDisplay(rhsDec)}`;
        return {
          ...state,
          currentEntry: evalRes.data.plain,
          enteringNew: true,
          expressionLine: `${exprText} =`,
          history: [
            { expression: exprText, result: evalRes.data.formatted },
            ...state.history.slice(0, 19),
          ],
        };
      }

      return {
        ...state,
        enteringNew: true,
        expressionLine: `${formatHandheldDisplay(currentDec)} =`,
      };
    }
  }
}
