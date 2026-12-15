"use client";

import { useState } from "react";
import { Receipt } from "lucide-react";
import {
  calculateIndiaIncomeTax,
  type IndiaAgeCategory,
  type IndiaFy,
  type IndiaTaxRegime,
} from "@/calculators/tax/india-income-tax";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { CalculatorToolbar } from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { UnitSelect } from "@/components/shared/unit-select";
import { formatCurrencyAmount } from "@/lib/calculation/currency";

export function IncomeTaxWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [fy, setFy] = useState<IndiaFy>("2025-26");
  const [regime, setRegime] = useState<IndiaTaxRegime>("new");
  const [ageCat, setAgeCat] = useState<IndiaAgeCategory>("below-60");
  const [isSalaried, setIsSalaried] = useState(true);
  const [incomeStr, setIncomeStr] = useState("1500000");
  const [deductionsStr, setDeductionsStr] = useState("150000");
  const [paidStr, setPaidStr] = useState("0");

  const outcome = calculateIndiaIncomeTax({
    financialYear: fy,
    regime,
    ageCategory: ageCat,
    isSalaried,
    grossSalaryAndIncome: Number(incomeStr),
    eligibleDeductions: Number(deductionsStr || "0"),
    taxAlreadyPaid: Number(paidStr || "0"),
  });

  const data = outcome.ok ? outcome.data : null;

  return (
    <div className="space-y-4">
      <CalculatorWorkspace
        toolbar={
          <CalculatorToolbar
            left={
              <UnitSelect
                id="itax-fy"
                label="Assessment / Financial Year"
                value={fy}
                onChange={(e) => setFy(e.target.value as IndiaFy)}
                options={[
                  { value: "2025-26", label: "FY 2025–26 (AY 2026–27)" },
                  { value: "2024-25", label: "FY 2024–25 (AY 2025–26)" },
                ]}
              />
            }
            right={
              <UnitSelect
                id="itax-regime"
                label="Tax Regime"
                value={regime}
                onChange={(e) => setRegime(e.target.value as IndiaTaxRegime)}
                options={[
                  { value: "new", label: "New Regime (Default 115BAC)" },
                  { value: "old", label: "Old Regime" },
                ]}
              />
            }
          />
        }
        mobileSummary={
          <MobileLiveSummary
            primaryLabel="Total Estimated Tax"
            primaryTone="negative"
            primaryValue={data ? formatCurrencyAmount(data.totalEstimatedTax, "INR") : "—"}
          />
        }
        inputs={
          <>
            <WorkspaceHeader
              icon="receipt"
              iconColor="#DC2626"
              title="Income Tax Calculator (India)"
              subtitle="Estimate India income tax slabs, Sec 87A rebate, surcharge, and 4% cess"
              badge={{ label: `India ${fy}`, tone: "negative", Icon: Receipt }}
            />

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <NumericInput
                id="itax-income"
                label="Gross annual income"
                unit="₹"
                value={incomeStr}
                onChange={(e) => setIncomeStr(e.target.value)}
              />
              <UnitSelect
                id="itax-salaried"
                label="Taxpayer type"
                value={isSalaried ? "salaried" : "other"}
                onChange={(e) => setIsSalaried(e.target.value === "salaried")}
                options={[
                  { value: "salaried", label: "Salaried / Pensioner" },
                  { value: "other", label: "Non-salaried / Business" },
                ]}
              />

              {regime === "old" ? (
                <>
                  <UnitSelect
                    id="itax-age"
                    label="Age bracket"
                    value={ageCat}
                    onChange={(e) => setAgeCat(e.target.value as IndiaAgeCategory)}
                    options={[
                      { value: "below-60", label: "Below 60 years" },
                      { value: "senior-60-79", label: "Senior (60–79 years)" },
                      { value: "super-senior-80", label: "Super Senior (80+ years)" },
                    ]}
                  />
                  <NumericInput
                    id="itax-ded"
                    label="Eligible Ch. VI-A / HRA deductions"
                    unit="₹"
                    value={deductionsStr}
                    onChange={(e) => setDeductionsStr(e.target.value)}
                  />
                </>
              ) : null}

              <NumericInput
                id="itax-paid"
                label="TDS / Advance tax already paid"
                unit="₹"
                value={paidStr}
                onChange={(e) => setPaidStr(e.target.value)}
              />
            </div>

            {!outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
          </>
        }
        results={
          <CalculatorResult
            primaryLabel="Total Estimated Income Tax"
            primaryTone="negative"
            primaryValue={data ? formatCurrencyAmount(data.totalEstimatedTax, "INR") : "—"}
            primarySubtext={
              data
                ? `Taxable income: ${formatCurrencyAmount(data.taxableIncome, "INR")} · Effective rate: ${data.effectiveTaxRatePercent.toFixed(2)}%`
                : undefined
            }
            secondaryResults={
              data
                ? [
                    {
                      label: "Standard deduction",
                      value: formatCurrencyAmount(data.standardDeduction, "INR"),
                    },
                    {
                      label: "Base slab tax",
                      value: formatCurrencyAmount(data.baseTaxBeforeRebate, "INR"),
                    },
                    {
                      label: "Sec 87A rebate / relief",
                      value: formatCurrencyAmount(data.rebate87A, "INR"),
                      tone: "positive",
                    },
                    { label: "Surcharge", value: formatCurrencyAmount(data.surcharge, "INR") },
                    {
                      label: "Health & Education Cess (4%)",
                      value: formatCurrencyAmount(data.cess, "INR"),
                    },
                    {
                      label: data.netTaxPayable >= 0 ? "Net tax payable" : "Estimated refund",
                      value: formatCurrencyAmount(Math.abs(data.netTaxPayable), "INR"),
                      tone: data.netTaxPayable <= 0 ? "positive" : "negative",
                    },
                  ]
                : []
            }
            criticalNotice={criticalNotice}
          />
        }
      />

      {data ? (
        <section className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <h3 className="mb-2 text-[15px] font-semibold text-[var(--color-text-primary)]">
            Slab-Wise Tax Calculation
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                  <th className="py-2 pr-3 font-medium">Income Slab</th>
                  <th className="py-2 pr-3 font-medium">Rate</th>
                  <th className="py-2 pr-3 text-right font-medium">Taxable Slice</th>
                  <th className="py-2 text-right font-medium">Tax</th>
                </tr>
              </thead>
              <tbody>
                {data.slabBreakdown.map((row) => (
                  <tr
                    key={row.slabLabel}
                    className="border-b border-[var(--color-border)] last:border-b-0"
                  >
                    <td className="py-2 pr-3 font-medium">{row.slabLabel}</td>
                    <td className="py-2 pr-3 tabular-nums">{row.ratePercent}%</td>
                    <td className="py-2 pr-3 text-right tabular-nums">
                      {formatCurrencyAmount(row.taxableSlice, "INR")}
                    </td>
                    <td className="py-2 text-right tabular-nums font-semibold">
                      {formatCurrencyAmount(row.taxAmount, "INR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
