import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  INITIAL_BASIC_STATE,
  reduceBasicCalcState,
  type BasicCalcAction,
} from "@/calculators/mathematics/basic/state-machine";
import { evaluateScientific } from "@/calculators/mathematics/scientific/engine";

function runSequence(actions: BasicCalcAction[]) {
  return actions.reduce(reduceBasicCalcState, INITIAL_BASIC_STATE);
}

describe("Basic Calculator Handheld State Machine Reference Cases", () => {
  it("handles all mandatory arithmetic, decimal, and contextual percentage cases", () => {
    // 25 + 75 = 100
    const add = runSequence([
      { type: "digit", digit: "2" },
      { type: "digit", digit: "5" },
      { type: "operator", operator: "+" },
      { type: "digit", digit: "7" },
      { type: "digit", digit: "5" },
      { type: "equals" },
    ]);
    expect(add.currentEntry).toBe("100");

    // 0.1 + 0.2 = 0.3
    const dec = runSequence([
      { type: "digit", digit: "0" },
      { type: "dot" },
      { type: "digit", digit: "1" },
      { type: "operator", operator: "+" },
      { type: "digit", digit: "0" },
      { type: "dot" },
      { type: "digit", digit: "2" },
      { type: "equals" },
    ]);
    expect(dec.currentEntry).toBe("0.3");

    // 200 + 10% = 220
    const addPct = runSequence([
      { type: "digit", digit: "2" },
      { type: "digit", digit: "0" },
      { type: "digit", digit: "0" },
      { type: "operator", operator: "+" },
      { type: "digit", digit: "1" },
      { type: "digit", digit: "0" },
      { type: "percent" },
      { type: "equals" },
    ]);
    expect(addPct.currentEntry).toBe("220");

    // 200 - 10% = 180
    const subPct = runSequence([
      { type: "digit", digit: "2" },
      { type: "digit", digit: "0" },
      { type: "digit", digit: "0" },
      { type: "operator", operator: "-" },
      { type: "digit", digit: "1" },
      { type: "digit", digit: "0" },
      { type: "percent" },
      { type: "equals" },
    ]);
    expect(subPct.currentEntry).toBe("180");

    // 200 * 10% = 20
    const mulPct = runSequence([
      { type: "digit", digit: "2" },
      { type: "digit", digit: "0" },
      { type: "digit", digit: "0" },
      { type: "operator", operator: "*" },
      { type: "digit", digit: "1" },
      { type: "digit", digit: "0" },
      { type: "percent" },
      { type: "equals" },
    ]);
    expect(mulPct.currentEntry).toBe("20");

    // 200 / 10% = 2000
    const divPct = runSequence([
      { type: "digit", digit: "2" },
      { type: "digit", digit: "0" },
      { type: "digit", digit: "0" },
      { type: "operator", operator: "/" },
      { type: "digit", digit: "1" },
      { type: "digit", digit: "0" },
      { type: "percent" },
      { type: "equals" },
    ]);
    expect(divPct.currentEntry).toBe("2000");

    // 5 / 0 -> controlled error
    const divZero = runSequence([
      { type: "digit", digit: "5" },
      { type: "operator", operator: "/" },
      { type: "digit", digit: "0" },
      { type: "equals" },
    ]);
    expect(divZero.error).toBe("Cannot divide by zero.");
  });

  it("supports repeated equals, memory operations, and Clear Entry", () => {
    const repeated = runSequence([
      { type: "digit", digit: "5" },
      { type: "operator", operator: "+" },
      { type: "digit", digit: "2" },
      { type: "equals" },
      { type: "equals" },
      { type: "equals" },
    ]);
    expect(repeated.currentEntry).toBe("11");

    const mem = runSequence([
      { type: "digit", digit: "8" },
      { type: "memoryAdd" },
      { type: "clearEntry" },
      { type: "digit", digit: "3" },
      { type: "memorySubtract" },
      { type: "memoryRecall" },
    ]);
    expect(mem.currentEntry).toBe("5");
  });
});

describe("Scientific Calculator Mandatory Reference Cases & Invariants", () => {
  it("evaluates precedence, unary powers, roots, trig, logs, combinatorics, and fractions", () => {
    expect(evaluateScientific("2 + 3 * 4")).toMatchObject({ ok: true, value: 14 });
    expect(evaluateScientific("(2 + 3) * 4")).toMatchObject({ ok: true, value: 20 });
    expect(evaluateScientific("2^10")).toMatchObject({ ok: true, value: 1024 });
    expect(evaluateScientific("2^3^2")).toMatchObject({ ok: true, value: 512 });
    expect(evaluateScientific("-2^2")).toMatchObject({ ok: true, value: -4 });
    expect(evaluateScientific("(-2)^2")).toMatchObject({ ok: true, value: 4 });
    expect(evaluateScientific("sqrt(144)")).toMatchObject({ ok: true, value: 12 });
    expect(evaluateScientific("cbrt(-27)")).toMatchObject({ ok: true, value: -3 });
    expect(evaluateScientific("sin(30)", "deg")).toMatchObject({ ok: true, value: 0.5 });
    expect(evaluateScientific("cos(60)", "deg")).toMatchObject({ ok: true, value: 0.5 });
    expect(evaluateScientific("tan(45)", "deg")).toMatchObject({ ok: true, value: 1 });
    expect(evaluateScientific("sin(pi / 2)", "rad")).toMatchObject({ ok: true, value: 1 });
    expect(evaluateScientific("sin(100)", "grad")).toMatchObject({ ok: true, value: 1 });
    expect(evaluateScientific("asin(0.5)", "deg")).toMatchObject({ ok: true, value: 30 });
    expect(evaluateScientific("log10(1000)")).toMatchObject({ ok: true, value: 3 });
    expect(evaluateScientific("ln(e)")).toMatchObject({ ok: true, value: 1 });
    expect(evaluateScientific("5!")).toMatchObject({ ok: true, value: 120 });
    expect(evaluateScientific("0!")).toMatchObject({ ok: true, value: 1 });
    expect(evaluateScientific("5P2")).toMatchObject({ ok: true, value: 20 });
    expect(evaluateScientific("5C2")).toMatchObject({ ok: true, value: 10 });
    expect(evaluateScientific("1/3 + 1/6")).toMatchObject({
      ok: true,
      value: 0.5,
      fractionFormatted: "1/2",
    });

    expect(evaluateScientific("tan(90)", "deg").ok).toBe(false);
    expect(evaluateScientific("ln(0)").ok).toBe(false);
    expect(evaluateScientific("sqrt(-1)").ok).toBe(false);
  });

  it("verifies scientific mathematical invariants via fast-check (seed: 424242)", () => {
    fc.assert(
      fc.property(fc.integer({ min: -360, max: 360 }), (deg) => {
        const res = evaluateScientific(`sin(${deg})^2 + cos(${deg})^2`, "deg");
        return res.ok && Math.abs(res.value - 1) < 1e-9;
      }),
      { seed: 424242, numRuns: 40 }
    );

    fc.assert(
      fc.property(fc.integer({ min: 1, max: 15 }), fc.integer({ min: 0, max: 15 }), (n, rRaw) => {
        const r = Math.min(rRaw, n);
        const left = evaluateScientific(`ncr(${n}, ${r})`);
        const right = evaluateScientific(`ncr(${n}, ${n - r})`);
        return left.ok && right.ok && left.value === right.value;
      }),
      { seed: 424242, numRuns: 30 }
    );
  });
});
