import { describe, expect, it } from "vitest";
import { clock, lapStats, phaseAt } from "@/calculators/utilities/clocks";
import { drawNumbers, flipCoins, integer } from "@/calculators/utilities/random";
import { classroomNumber, commonNumbers, divisors } from "@/calculators/mathematics/classroom";
import { compileGraph, sampleGraph } from "@/calculators/mathematics/graph";
import { estimateTime, writingStats } from "@/calculators/education/writing";
import { CALCULATORS } from "@/data/calculators";
import { LEARNING_TOOLS } from "@/data/learning-tools";
import { learningGuide } from "@/data/learning-guides";
import { getCalculatorHref, getPublishedCalculators } from "@/lib/validation/registry";
import { createSearchEngine } from "@/lib/search/search-engine";

describe("Published utility and education tools", () => {
  const all = getPublishedCalculators(CALCULATORS);
  const engine = createSearchEngine(all);
  it("has ten distinct entries with no conflicting routes, names or metadata", () => {
    expect(LEARNING_TOOLS).toHaveLength(10);
    for (const key of ["slug", "id", "name", "seoTitle", "seoDescription"] as const)
      expect(new Set(all.map((tool) => tool[key])).size).toBe(all.length);
    expect(new Set(all.map((tool) => getCalculatorHref(tool))).size).toBe(all.length);
  });
  it.each(LEARNING_TOOLS)("finds $name and its aliases on one published page", async (tool) => {
    const guide = learningGuide(tool.id)!;
    expect(guide.howToUse.length).toBeGreaterThanOrEqual(3);
    expect(guide.howToUse.length).toBeLessThanOrEqual(5);
    expect(guide.faqs.length).toBeGreaterThanOrEqual(4);
    expect(guide.faqs.length).toBeLessThanOrEqual(6);
    expect(guide.workedExamples).toHaveLength(1);
    expect(tool.relatedIds.length).toBeGreaterThanOrEqual(4);
    expect(tool.relatedIds.length).toBeLessThanOrEqual(6);
    for (const id of tool.relatedIds)
      expect(all.some((t) => t.id === id && id !== tool.id)).toBe(true);
    for (const q of [tool.name, ...tool.alternativeNames]) {
      expect((await engine.search(q))[0]?.id, q).toEqual(tool.id);
    }
  });
});
describe("Clocks", () => {
  it.each([
    [60, "00:01:00"],
    [90, "00:01:30"],
    [3600, "01:00:00"],
    [-1, "00:00:00"],
  ] as const)("formats %i seconds", (s, value) => expect(clock(s * 1000)).toBe(value));
  it("handles a delayed wake, cycle rollover and the final deadline", () => {
    const stages = [
      { label: "Focus", ms: 60000 },
      { label: "Rest", ms: 15000 },
    ];
    expect(phaseAt(stages, 0, false).progress).toBe(1);
    expect(phaseAt(stages, 60000, false)).toMatchObject({ step: 1, remaining: 15000 });
    expect(phaseAt(stages, 300125, true)).toMatchObject({ step: 8, remaining: 59875 });
    expect(phaseAt(stages, 75000, false)).toMatchObject({ step: -1, remaining: 0 });
    expect(phaseAt([], 0, false).remaining).toBe(0);
  });
  it("reports completed lap differences and hundredths", () => {
    expect(lapStats([10000, 25000])).toEqual({
      laps: [10000, 15000],
      average: 12500,
      fastest: 10000,
      slowest: 15000,
    });
    expect(clock(12509, true)).toBe("00:00:12.50");
  });
});
describe("Function plotter", () => {
  it.each([
    ["y=x²", 3, 9],
    ["y = 2x + 3", 4, 11],
    ["2(x+1)", 3, 8],
    ["sin(90°)", 0, 1],
    ["cos(0)", 0, 1],
    ["-x^2", 3, -9],
    ["2^3^2", 1, 512],
    ["2^-2", 0, 0.25],
    ["abs(-x)", 2, 2],
    ["ln(e)+log(10)", 0, 2],
    ["exp(0)", 0, 1],
    ["sin(π/2)", 0, 1],
    ["x^3-x", 2, 6],
  ] as const)("%s at %i", (source, x, y) => expect(compileGraph(source)(x)).toBeCloseTo(y));
  it("respects degrees and domain errors", () => {
    expect(compileGraph("sin(x)", true)(90)).toBeCloseTo(1);
    expect(compileGraph("tan(90)", true)(0)).toBeNaN();
    for (const expr of ["sqrt(-1)", "1/0", "log(0)", "2^9999", "1/exp(900)"])
      expect(compileGraph(expr)(0)).toBeNaN();
  });
  it.each([
    "",
    "(",
    "x**2",
    "x)",
    "2;3",
    "sin x",
    "foo(x)",
    "window.alert(1)",
    "x.constructor",
    "x=2",
    "x".repeat(161),
    "+".repeat(90) + "x",
  ])("rejects %s", (source) => expect(() => compileGraph(source)).toThrow());
  it.each([0, 0.113])("breaks the line across a pole at %s", (pole) => {
    const points = sampleGraph(compileGraph("1/(x-" + pole + ")"), -2, 2, 100, 75);
    expect(points.some(([, y]) => Number.isNaN(y))).toBe(true);
    for (let i = 1; i < points.length; i++) {
      const [a, u] = points[i - 1],
        [b, v] = points[i];
      if (a < pole && b > pole) expect(Number.isFinite(u) && Number.isFinite(v)).toBe(false);
    }
    expect(points.length).toBeLessThan(13000);
  });
});
describe("Random tools", () => {
  it("uses inclusive bounds and unique draws without allocating the input range", () => {
    expect(drawNumbers(1, 1, 3, false)).toEqual([1, 1, 1]);
    expect(drawNumbers(-10, 10, 1000, false).every((n) => n >= -10 && n <= 10)).toBe(true);
    expect(drawNumbers(1, 10, 10, true).sort((a, b) => a - b)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ]);
    expect(
      new Set(drawNumbers(Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER, 1000, true)).size
    ).toBe(1000);
  });
  it("rejects invalid and impossible draws", () => {
    for (const raw of ["", "1.2", "1e3", "9007199254740992"]) expect(integer(raw)).toBeNull();
    expect(integer("-10")).toBe(-10);
    for (const qty of [0, -1, 1.5, 1001, 11]) expect(() => drawNumbers(1, 10, qty, true)).toThrow();
    expect(() => drawNumbers(2, 1, 1, false)).toThrow();
    expect(() => flipCoins(1001)).toThrow();
  });
  it.each([1, 10, 50, 100, 500, 1000])("accounts for all %i flips", (n) => {
    const coins = flipCoins(n);
    const heads = coins.filter((c) => c === true).length,
      tails = coins.filter((c) => c === false).length;
    expect(heads + tails).toBe(n);
    expect((100 * heads) / n + (100 * tails) / n).toBeCloseTo(100);
  });
});
describe("Classroom arithmetic", () => {
  it("lists exact factors and pairs once including perfect squares", () => {
    expect(divisors(12)).toMatchObject({
      factors: [1, 2, 3, 4, 6, 12],
      pairs: [
        [1, 12],
        [2, 6],
        [3, 4],
      ],
      sum: 28,
      primes: [2, 2, 3],
    });
    expect(divisors(36).factors).toHaveLength(9);
    expect(divisors(1).factors).toEqual([1]);
    expect(divisors(1000000).factors).toHaveLength(49);
    expect(() => divisors(Infinity)).toThrow();
    expect(classroomNumber("0")).toMatch(/infinitely/);
    expect(classroomNumber("0", true)).toBe(0);
    expect(classroomNumber("-7", true)).toMatch(/outside/);
    for (const raw of ["2.5", "1000001", ""])
      expect(typeof classroomNumber(raw, true)).toBe("string");
  });
  it("classifies zero, one, primes and composites", () => {
    for (const n of [0, 1]) expect(divisors(n).kind).toBe("Neither prime nor composite");
    for (const n of [2, 3, 17, 97, 999983]) expect(divisors(n).kind).toBe("Prime number");
    for (const n of [4, 25, 100, 1000000]) expect(divisors(n).kind).toBe("Composite number");
  });
  it.each([
    ["12, 18", 6, 36],
    ["24 36 60", 12, 360],
    ["17,19", 1, 323],
    ["48,0", 48, 0],
    ["-12 18", 6, 36],
    ["4 6", 2, 12],
    ["4,6,8", 2, 24],
    ["7,11", 1, 77],
    ["0 6", 6, 0],
    ["-4 6", 2, 12],
    ["0,0", 0, 0],
  ] as const)("computes GCF and LCM of %s", (raw, g, l) => {
    expect(commonNumbers(raw)).toMatchObject({ gcf: BigInt(g), lcm: BigInt(l) });
  });
  it("returns an exact product beyond safe integer precision and rejects malformed lists", () => {
    expect(commonNumbers("1000000000 1000000001")).toMatchObject({
      lcm: BigInt("1000000001000000000"),
    });
    for (const text of ["", "1", "2.3 4", "1,,2", "1,", "9007199254740992 3", "2 ".repeat(13)])
      expect(typeof commonNumbers(text)).toBe("string");
  });
});
describe("Private writing statistics", () => {
  it.each([true, false])("counts text using segmenter = %s", (segmented) => {
    expect(writingStats("", segmented)).toEqual({
      words: 0,
      characters: 0,
      compact: 0,
      sentences: 0,
      paragraphs: 0,
      lines: 0,
      frequency: [],
    });
    expect(writingStats("Hello world", segmented)).toMatchObject({
      words: 2,
      characters: 11,
      compact: 10,
    });
    expect(writingStats("Hello   hello!\n\nDon't re-enter.", segmented)).toMatchObject({
      words: 4,
      sentences: 2,
      lines: 3,
      paragraphs: 2,
    });
    expect(writingStats("नमस्ते दुनिया ગુજરાતી ભાષા 😀", segmented).words).toBe(4);
    expect(writingStats("Tea tea Coffee", segmented).frequency[0]).toEqual(["tea", 2]);
  });
  it("counts graphemes and estimates time", () => {
    expect(writingStats("👨‍👩‍👧‍👦").characters).toBe(1);
    expect(estimateTime(200, 200)).toBe("1m 0s");
    expect(estimateTime(65, 130)).toBe("0m 30s");
  });
});
