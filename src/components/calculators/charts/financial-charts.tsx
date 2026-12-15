"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  formatCurrencyAmount,
  formatCurrencyCompact,
  type CurrencyCode,
} from "@/lib/calculation/currency";

interface DonutSlice {
  name: string;
  value: number;
  color: string;
}

export function PrincipalInterestDonutChart({
  slices,
  currency,
}: {
  slices: readonly DonutSlice[];
  currency: CurrencyCode;
}) {
  const validSlices = slices.filter((s) => s.value > 0);
  if (validSlices.length === 0) {
    return null;
  }

  return (
    <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
      <h3 className="mb-2 text-[13px] font-semibold text-[var(--color-text-primary)]">
        Cost Breakdown
      </h3>
      <div className="h-[190px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={[...validSlices]}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={48}
              outerRadius={74}
              paddingAngle={2}
              isAnimationActive={false}
            >
              {validSlices.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip formatter={(val) => formatCurrencyAmount(Number(val ?? 0), currency)} />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function LoanBalanceChart({
  data,
  currency,
  showComparison = false,
}: {
  data: readonly {
    label: string;
    balance: number;
    baselineBalance?: number;
  }[];
  currency: CurrencyCode;
  showComparison?: boolean;
}) {
  if (data.length === 0) {
    return null;
  }

  return (
    <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
      <h3 className="mb-2 text-[13px] font-semibold text-[var(--color-text-primary)]">
        {showComparison
          ? "Balance Over Time (Original vs Prepayment)"
          : "Outstanding Balance Over Time"}
      </h3>
      <div className="h-[210px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={[...data]} margin={{ top: 6, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#626575" }} />
            <YAxis
              tick={{ fontSize: 11, fill: "#626575" }}
              tickFormatter={(v) => formatCurrencyCompact(Number(v), currency)}
              width={64}
            />
            <Tooltip formatter={(val) => formatCurrencyAmount(Number(val ?? 0), currency)} />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            <Line
              type="monotone"
              dataKey="balance"
              name="Actual Balance"
              stroke="#2563EB"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
            {showComparison ? (
              <Line
                type="monotone"
                dataKey="baselineBalance"
                name="Original Schedule"
                stroke="#94A3B8"
                strokeDasharray="4 4"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            ) : null}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function YearlyBreakdownBarChart({
  data,
  currency,
  title = "Yearly Principal vs Interest",
}: {
  data: readonly {
    label: string;
    principal: number;
    interest: number;
  }[];
  currency: CurrencyCode;
  title?: string;
}) {
  if (data.length === 0) {
    return null;
  }

  return (
    <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
      <h3 className="mb-2 text-[13px] font-semibold text-[var(--color-text-primary)]">{title}</h3>
      <div className="h-[210px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={[...data]} margin={{ top: 6, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#626575" }} />
            <YAxis
              tick={{ fontSize: 11, fill: "#626575" }}
              tickFormatter={(v) => formatCurrencyCompact(Number(v), currency)}
              width={64}
            />
            <Tooltip formatter={(val) => formatCurrencyAmount(Number(val ?? 0), currency)} />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            <Bar
              dataKey="principal"
              name="Principal"
              stackId="a"
              fill="#2563EB"
              isAnimationActive={false}
            />
            <Bar
              dataKey="interest"
              name="Interest"
              stackId="a"
              fill="#DC2626"
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function CompoundGrowthChart({
  data,
  currency,
  showInflation = false,
}: {
  data: readonly {
    yearLabel: string;
    nominal: number;
    contributions: number;
    real: number;
  }[];
  currency: CurrencyCode;
  showInflation?: boolean;
}) {
  if (data.length === 0) {
    return null;
  }

  return (
    <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
      <h3 className="mb-2 text-[13px] font-semibold text-[var(--color-text-primary)]">
        {showInflation ? "Investment Growth vs. Today's Money" : "Investment Growth Over Time"}
      </h3>
      <div className="h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={[...data]} margin={{ top: 6, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="yearLabel" tick={{ fontSize: 11, fill: "#626575" }} />
            <YAxis
              tick={{ fontSize: 11, fill: "#626575" }}
              tickFormatter={(v) => formatCurrencyCompact(Number(v), currency)}
              width={64}
            />
            <Tooltip formatter={(val) => formatCurrencyAmount(Number(val ?? 0), currency)} />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            <Area
              type="monotone"
              dataKey="nominal"
              name="Total Value"
              stroke="#15803D"
              fill="#DCFCE7"
              strokeWidth={2}
              isAnimationActive={false}
            />
            <Area
              type="monotone"
              dataKey="contributions"
              name="Total Money Invested"
              stroke="#2563EB"
              fill="#DBEAFE"
              strokeWidth={2}
              isAnimationActive={false}
            />
            {showInflation ? (
              <Line
                type="monotone"
                dataKey="real"
                name="Value in Today's Money"
                stroke="#626575"
                strokeDasharray="4 4"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            ) : null}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function CompoundContributionsChart({
  data,
  currency,
}: {
  data: readonly {
    yearLabel: string;
    contributions: number;
    growth: number;
  }[];
  currency: CurrencyCode;
}) {
  if (data.length === 0) {
    return null;
  }

  return (
    <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
      <h3 className="mb-2 text-[13px] font-semibold text-[var(--color-text-primary)]">
        Total Money Invested vs. Estimated Growth
      </h3>
      <div className="h-[210px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={[...data]} margin={{ top: 6, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="yearLabel" tick={{ fontSize: 11, fill: "#626575" }} />
            <YAxis
              tick={{ fontSize: 11, fill: "#626575" }}
              tickFormatter={(v) => formatCurrencyCompact(Number(v), currency)}
              width={64}
            />
            <Tooltip formatter={(val) => formatCurrencyAmount(Number(val ?? 0), currency)} />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            <Bar
              dataKey="contributions"
              name="Total Money Invested"
              stackId="a"
              fill="#2563EB"
              isAnimationActive={false}
            />
            <Bar
              dataKey="growth"
              name="Estimated Growth"
              stackId="a"
              fill="#15803D"
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
