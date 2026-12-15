import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export interface AverageOutput {
  count: number;
  sum: number;
  mean: number;
  median: number;
  modes: number[];
  min: number;
  max: number;
  range: number;
}

export function parseDatasetTokens(raw: string): CalcOutcome<number[]> {
  const tokens = raw
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (tokens.length === 0) {
    return { ok: false, error: "Enter at least one number." };
  }
  if (tokens.length > 10000) {
    return { ok: false, error: "Dataset exceeds maximum limit of 10,000 values." };
  }
  const nums: number[] = [];
  for (const tok of tokens) {
    const v = Number(tok);
    if (!Number.isFinite(v)) {
      return { ok: false, error: `Invalid number in dataset: "${tok}"` };
    }
    nums.push(v);
  }
  return { ok: true, data: nums };
}

export function calculateAverageStats(values: readonly number[]): CalcOutcome<AverageOutput> {
  if (values.length === 0) {
    return { ok: false, error: "Dataset must contain at least one value." };
  }
  const sorted = [...values].sort((a, b) => a - b);
  const count = sorted.length;
  const sum = sorted.reduce((acc, x) => acc + x, 0);
  const mean = sum / count;
  const median =
    count % 2 === 1 ? sorted[(count - 1) / 2] : (sorted[count / 2 - 1] + sorted[count / 2]) / 2;

  const freq = new Map<number, number>();
  let maxFreq = 0;
  for (const v of sorted) {
    const f = (freq.get(v) ?? 0) + 1;
    freq.set(v, f);
    if (f > maxFreq) maxFreq = f;
  }
  const modes =
    maxFreq > 1
      ? Array.from(freq.entries())
          .filter(([, f]) => f === maxFreq)
          .map(([v]) => v)
      : [];

  const min = sorted[0];
  const max = sorted[count - 1];
  return {
    ok: true,
    data: {
      count,
      sum,
      mean,
      median,
      modes,
      min,
      max,
      range: max - min,
    },
  };
}

export function calculateWeightedAverage(
  rows: readonly { value: number; weight: number }[]
): CalcOutcome<{ weightedMean: number; totalWeight: number; weightedSum: number }> {
  if (rows.length === 0) {
    return { ok: false, error: "Add at least one value-weight pair." };
  }
  let wSum = 0;
  let totalW = 0;
  for (const row of rows) {
    if (!Number.isFinite(row.value) || !Number.isFinite(row.weight) || row.weight < 0) {
      return { ok: false, error: "Values must be finite and weights must be non-negative." };
    }
    wSum += row.value * row.weight;
    totalW += row.weight;
  }
  if (totalW <= 0) {
    return { ok: false, error: "Total weight must be greater than zero." };
  }
  return {
    ok: true,
    data: {
      weightedMean: wSum / totalW,
      totalWeight: totalW,
      weightedSum: wSum,
    },
  };
}
