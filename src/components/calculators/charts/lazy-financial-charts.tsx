"use client";

import dynamic from "next/dynamic";

function ChartPlaceholder() {
  return (
    <div
      aria-hidden="true"
      className="h-[246px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
    />
  );
}

const loading = () => <ChartPlaceholder />;

export const PrincipalInterestDonutChart = dynamic(
  () =>
    import("@/components/calculators/charts/financial-charts").then(
      (m) => m.PrincipalInterestDonutChart
    ),
  { ssr: false, loading }
);

export const LoanBalanceChart = dynamic(
  () => import("@/components/calculators/charts/financial-charts").then((m) => m.LoanBalanceChart),
  { ssr: false, loading }
);

export const YearlyBreakdownBarChart = dynamic(
  () =>
    import("@/components/calculators/charts/financial-charts").then(
      (m) => m.YearlyBreakdownBarChart
    ),
  { ssr: false, loading }
);

export const CompoundGrowthChart = dynamic(
  () =>
    import("@/components/calculators/charts/financial-charts").then((m) => m.CompoundGrowthChart),
  { ssr: false, loading }
);

export const CompoundContributionsChart = dynamic(
  () =>
    import("@/components/calculators/charts/financial-charts").then(
      (m) => m.CompoundContributionsChart
    ),
  { ssr: false, loading }
);

