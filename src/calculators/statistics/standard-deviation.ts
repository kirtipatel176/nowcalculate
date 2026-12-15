import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export interface StandardDeviationOutput {
  count: number;
  mean: number;
  sumOfSquaredDeviations: number;
  variance: number;
  standardDeviation: number;
  mode: "population" | "sample";
}

/**
 * Computes variance and standard deviation via Welford's one-pass numerically stable algorithm.
 */
export function calculateStandardDeviation(
  values: readonly number[],
  mode: "population" | "sample"
): CalcOutcome<StandardDeviationOutput> {
  if (values.length === 0) {
    return { ok: false, error: "Enter at least one number." };
  }
  if (mode === "sample" && values.length < 2) {
    return {
      ok: false,
      error: "Sample standard deviation requires at least 2 observations (n − 1 denominator).",
    };
  }

  let count = 0;
  let mean = 0;
  let m2 = 0;

  for (const x of values) {
    if (!Number.isFinite(x)) {
      return { ok: false, error: "All dataset entries must be finite numbers." };
    }
    count += 1;
    const delta = x - mean;
    mean += delta / count;
    const delta2 = x - mean;
    m2 += delta * delta2;
  }

  const denominator = mode === "population" ? count : count - 1;
  const variance = m2 / denominator;
  const standardDeviation = Math.sqrt(variance);

  return {
    ok: true,
    data: {
      count,
      mean,
      sumOfSquaredDeviations: m2,
      variance,
      standardDeviation,
      mode,
    },
  };
}
