"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, House } from "lucide-react";
import { calculateMortgage } from "@/calculators/finance/mortgage";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { LoanBalanceChart } from "@/components/calculators/charts/lazy-financial-charts";
import {
  CalculatorToolbar,
  CurrencySelector,
} from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ScheduleTable } from "@/components/calculators/results/schedule-table";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { UnitSelect } from "@/components/shared/unit-select";
import {
  formatCurrencyAmount,
  getCurrencySpec,
  type CurrencyCode,
} from "@/lib/calculation/currency";
import type { PaymentFrequency } from "@/lib/calculation/date-utils";
import { parseStrictNumericInput } from "@/lib/calculation/validation";

export function MortgageWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [homePriceStr, setHomePriceStr] = useState("400000");
  const [downMode, setDownMode] = useState<"percent" | "amount">("percent");
  const [downValueStr, setDownValueStr] = useState("20");
  const [rateStr, setRateStr] = useState("6.5");
  const [termYearsStr, setTermYearsStr] = useState("30");
  const [frequency, setFrequency] = useState<PaymentFrequency>("monthly");
  const [showEscrow, setShowEscrow] = useState(false);
  const [propTaxStr, setPropTaxStr] = useState("4800");
  const [insuranceStr, setInsuranceStr] = useState("1500");
  const [pmiStr, setPmiStr] = useState("0");
  const [hoaStr, setHoaStr] = useState("0");
  const [extraStr, setExtraStr] = useState("0");

  const spec = getCurrencySpec(currency);

  const vPrice = parseStrictNumericInput(homePriceStr, {
    label: "Home price",
    min: 1000,
    max: 100_000_000,
  });
  const vDown = parseStrictNumericInput(downValueStr, {
    label: "Down payment",
    min: 0,
    max: 100_000_000,
  });
  const vRate = parseStrictNumericInput(rateStr, { label: "Interest rate", min: 0, max: 40 });
  const vTerm = parseStrictNumericInput(termYearsStr, {
    label: "Mortgage term",
    min: 1,
    max: 50,
    allowDecimal: false,
  });
  const vTax = parseStrictNumericInput(propTaxStr, {
    label: "Property tax",
    min: 0,
    max: 1_000_000,
  });
  const vIns = parseStrictNumericInput(insuranceStr, {
    label: "Home insurance",
    min: 0,
    max: 1_000_000,
  });
  const vPmi = parseStrictNumericInput(pmiStr, {
    label: "Mortgage insurance",
    min: 0,
    max: 100_000,
  });
  const vHoa = parseStrictNumericInput(hoaStr, { label: "Association fees", min: 0, max: 100_000 });
  const vExtra = parseStrictNumericInput(extraStr, {
    label: "Extra payment",
    min: 0,
    max: 1_000_000,
  });

  const outcome =
    vPrice.valid &&
    vDown.valid &&
    vRate.valid &&
    vTerm.valid &&
    vTax.valid &&
    vIns.valid &&
    vPmi.valid &&
    vHoa.valid &&
    vExtra.valid
      ? calculateMortgage({
          homePrice: vPrice.value,
          downPaymentMode: downMode,
          downPaymentValue: vDown.value,
          annualRatePercent: vRate.value,
          termYears: vTerm.value,
          paymentFrequency: frequency,
          annualPropertyTax: vTax.value,
          annualHomeInsurance: vIns.value,
          monthlyPmi: vPmi.value,
          monthlyHoa: vHoa.value,
          extraPaymentPerPeriod: vExtra.value,
          currency,
        })
      : null;

  const data = outcome && outcome.ok ? outcome.data : null;

  function handleReset() {
    setCurrency("USD");
    setHomePriceStr("400000");
    setDownMode("percent");
    setDownValueStr("20");
    setRateStr("6.5");
    setTermYearsStr("30");
    setFrequency("monthly");
    setPropTaxStr("4800");
    setInsuranceStr("1500");
    setPmiStr("0");
    setHoaStr("0");
    setExtraStr("0");
  }

  return (
    <div className="space-y-4">
      <CalculatorWorkspace
        toolbar={
          <CalculatorToolbar
            modeLabel="Mortgage settings"
            left={
              <UnitSelect
                id="mort-freq"
                label="Payment frequency"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as PaymentFrequency)}
                options={[
                  { value: "monthly", label: "Monthly Payments" },
                  { value: "quarterly", label: "Quarterly Payments" },
                  { value: "semiannual", label: "Semiannual Payments" },
                  { value: "annual", label: "Annual Payments" },
                ]}
              />
            }
            right={<CurrencySelector id="mort-curr" value={currency} onChange={setCurrency} />}
          />
        }
        mobileSummary={
          <MobileLiveSummary
            primaryLabel="Total Housing Payment"
            primaryTone="primary"
            primaryValue={data ? formatCurrencyAmount(data.totalHousingPayment, currency) : "—"}
            metrics={
              data
                ? [
                    {
                      label: "Principal & Interest",
                      value: formatCurrencyAmount(data.principalAndInterest, currency),
                    },
                    {
                      label: "Loan Amount",
                      value: formatCurrencyAmount(data.loanPrincipal, currency),
                    },
                  ]
                : []
            }
          />
        }
        inputs={
          <>
            <WorkspaceHeader
              icon="house"
              iconColor="#2563EB"
              title="Mortgage Calculator"
              subtitle="Estimate monthly P&I plus taxes, insurance, PMI, and HOA"
              badge={{ label: "PITI Housing", tone: "primary", Icon: House }}
            />

            <NumericInput
              id="mort-price"
              label="Property purchase price"
              unit={spec.symbol}
              value={homePriceStr}
              onChange={(e) => setHomePriceStr(e.target.value)}
              error={!vPrice.valid ? vPrice.error : null}
            />

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <UnitSelect
                id="mort-down-mode"
                label="Down payment type"
                value={downMode}
                onChange={(e) => {
                  const next = e.target.value as "percent" | "amount";
                  setDownMode(next);
                  setDownValueStr(next === "percent" ? "20" : "80000");
                }}
                options={[
                  { value: "percent", label: "Percentage (%)" },
                  { value: "amount", label: `Amount (${spec.symbol})` },
                ]}
              />
              <NumericInput
                id="mort-down-val"
                label="Down payment"
                unit={downMode === "percent" ? "%" : spec.symbol}
                value={downValueStr}
                onChange={(e) => setDownValueStr(e.target.value)}
                error={!vDown.valid ? vDown.error : null}
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <NumericInput
                id="mort-rate"
                label="Interest rate"
                unit="%"
                value={rateStr}
                onChange={(e) => setRateStr(e.target.value)}
                error={!vRate.valid ? vRate.error : null}
              />
              <NumericInput
                id="mort-term"
                label="Term"
                unit="yr"
                allowDecimal={false}
                value={termYearsStr}
                onChange={(e) => setTermYearsStr(e.target.value)}
                error={!vTerm.valid ? vTerm.error : null}
              />
            </div>

            <button
              type="button"
              onClick={() => setShowEscrow((p) => !p)}
              aria-expanded={showEscrow}
              className="flex min-h-[44px] w-full items-center justify-between rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] px-3 py-2 text-[13px] font-medium text-[var(--color-text-primary)] hover:border-[var(--color-primary)]"
            >
              <span>Taxes, insurance, HOA & extra payments</span>
              {showEscrow ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {showEscrow ? (
              <div className="grid grid-cols-1 gap-2.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3 sm:grid-cols-2">
                <NumericInput
                  id="mort-tax"
                  label="Annual property tax"
                  unit={spec.symbol}
                  value={propTaxStr}
                  onChange={(e) => setPropTaxStr(e.target.value)}
                  error={!vTax.valid ? vTax.error : null}
                />
                <NumericInput
                  id="mort-ins"
                  label="Annual home insurance"
                  unit={spec.symbol}
                  value={insuranceStr}
                  onChange={(e) => setInsuranceStr(e.target.value)}
                  error={!vIns.valid ? vIns.error : null}
                />
                <NumericInput
                  id="mort-pmi"
                  label="Monthly PMI"
                  unit={spec.symbol}
                  value={pmiStr}
                  onChange={(e) => setPmiStr(e.target.value)}
                  error={!vPmi.valid ? vPmi.error : null}
                />
                <NumericInput
                  id="mort-hoa"
                  label="Monthly HOA fees"
                  unit={spec.symbol}
                  value={hoaStr}
                  onChange={(e) => setHoaStr(e.target.value)}
                  error={!vHoa.valid ? vHoa.error : null}
                />
                <div className="sm:col-span-2">
                  <NumericInput
                    id="mort-extra"
                    label="Extra principal per payment"
                    unit={spec.symbol}
                    value={extraStr}
                    onChange={(e) => setExtraStr(e.target.value)}
                    error={!vExtra.valid ? vExtra.error : null}
                  />
                </div>
              </div>
            ) : null}

            {outcome && !outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
          </>
        }
        results={
          <CalculatorResult
            primaryLabel="Estimated Total Housing Payment"
            primaryTone="primary"
            primaryValue={data ? formatCurrencyAmount(data.totalHousingPayment, currency) : "—"}
            primarySubtext={
              data
                ? `P&I: ${formatCurrencyAmount(data.principalAndInterest, currency)} · Loan: ${formatCurrencyAmount(data.loanPrincipal, currency)}`
                : undefined
            }
            secondaryResults={
              data
                ? [
                    {
                      label: "Principal & Interest",
                      value: formatCurrencyAmount(data.principalAndInterest, currency),
                      tone: "primary",
                    },
                    {
                      label: "Property Tax / period",
                      value: formatCurrencyAmount(data.propertyTaxPerPeriod, currency),
                    },
                    {
                      label: "Insurance + PMI + HOA",
                      value: formatCurrencyAmount(
                        data.homeInsurancePerPeriod + data.pmiPerPeriod + data.hoaPerPeriod,
                        currency
                      ),
                    },
                    {
                      label: "Total Interest",
                      value: formatCurrencyAmount(data.totalInterest, currency),
                      tone: "negative",
                    },
                    {
                      label: "Total Loan Repayment",
                      value: formatCurrencyAmount(data.totalLoanRepayment, currency),
                    },
                  ]
                : []
            }
            criticalNotice={criticalNotice}
            onReset={handleReset}
          />
        }
      />

      {data && data.schedule.length > 0 ? (
        <div className="space-y-4">
          <LoanBalanceChart
            currency={currency}
            data={data.schedule.map((r) => ({
              label: `P${r.period}`,
              balance: r.closingBalance,
            }))}
          />

          <ScheduleTable
            title="Mortgage Loan Amortization Schedule (P&I Only)"
            csvFilename="mortgage-amortization-schedule.csv"
            columns={[
              "Period",
              "Date",
              "Opening",
              "P&I Payment",
              "Principal",
              "Interest",
              "Closing",
            ]}
            rows={data.schedule.map((row) => [
              String(row.period),
              row.paymentDate,
              formatCurrencyAmount(row.openingBalance, currency),
              formatCurrencyAmount(row.totalPayment, currency),
              formatCurrencyAmount(row.principalPortion + row.extraPayment, currency),
              formatCurrencyAmount(row.interestPortion, currency),
              formatCurrencyAmount(row.closingBalance, currency),
            ])}
          />
        </div>
      ) : null}
    </div>
  );
}
