"use client";

import { useState } from "react";
import { Car } from "lucide-react";
import { calculateCarLoan } from "@/calculators/finance/car-loan";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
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
import { parseStrictNumericInput } from "@/lib/calculation/validation";

export function CarLoanWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [priceStr, setPriceStr] = useState("35000");
  const [downStr, setDownStr] = useState("5000");
  const [tradeInStr, setTradeInStr] = useState("4000");
  const [tradeLoanStr, setTradeLoanStr] = useState("0");
  const [taxStr, setTaxStr] = useState("7");
  const [tradeReducesTax, setTradeReducesTax] = useState(true);
  const [regFeeStr, setRegFeeStr] = useState("400");
  const [otherFeeStr, setOtherFeeStr] = useState("250");
  const [rateStr, setRateStr] = useState("6.2");
  const [termMonthsStr, setTermMonthsStr] = useState("60");

  const spec = getCurrencySpec(currency);

  const vPrice = parseStrictNumericInput(priceStr, {
    label: "Vehicle price",
    min: 500,
    max: 5_000_000,
  });
  const vDown = parseStrictNumericInput(downStr, { label: "Down payment", min: 0, max: 5_000_000 });
  const vTrade = parseStrictNumericInput(tradeInStr, {
    label: "Trade-in value",
    min: 0,
    max: 5_000_000,
  });
  const vTradeLoan = parseStrictNumericInput(tradeLoanStr, {
    label: "Trade-in payoff",
    min: 0,
    max: 5_000_000,
  });
  const vTax = parseStrictNumericInput(taxStr, { label: "Sales tax", min: 0, max: 40 });
  const vReg = parseStrictNumericInput(regFeeStr, {
    label: "Registration fee",
    min: 0,
    max: 100_000,
  });
  const vOther = parseStrictNumericInput(otherFeeStr, {
    label: "Other fees",
    min: 0,
    max: 100_000,
  });
  const vRate = parseStrictNumericInput(rateStr, { label: "Interest rate", min: 0, max: 40 });
  const vTerm = parseStrictNumericInput(termMonthsStr, {
    label: "Loan duration",
    min: 1,
    max: 120,
    allowDecimal: false,
  });

  const outcome =
    vPrice.valid &&
    vDown.valid &&
    vTrade.valid &&
    vTradeLoan.valid &&
    vTax.valid &&
    vReg.valid &&
    vOther.valid &&
    vRate.valid &&
    vTerm.valid
      ? calculateCarLoan({
          vehiclePrice: vPrice.value,
          downPayment: vDown.value,
          tradeInValue: vTrade.value,
          tradeInLoanBalance: vTradeLoan.value,
          salesTaxPercent: vTax.value,
          tradeInReducesTaxBase: tradeReducesTax,
          registrationFees: vReg.value,
          otherFinancedFees: vOther.value,
          annualRatePercent: vRate.value,
          termMonths: vTerm.value,
          currency,
        })
      : null;

  const data = outcome && outcome.ok ? outcome.data : null;

  return (
    <div className="space-y-4">
      <CalculatorWorkspace
        toolbar={
          <CalculatorToolbar
            left={
              <UnitSelect
                id="auto-tax-rule"
                label="Trade-in tax credit"
                value={tradeReducesTax ? "credit" : "full"}
                onChange={(e) => setTradeReducesTax(e.target.value === "credit")}
                options={[
                  { value: "credit", label: "Tax on (Price − Trade-in)" },
                  { value: "full", label: "Tax on full price" },
                ]}
              />
            }
            right={<CurrencySelector id="auto-curr" value={currency} onChange={setCurrency} />}
          />
        }
        mobileSummary={
          <MobileLiveSummary
            primaryLabel="Monthly Payment"
            primaryTone="indigo"
            primaryValue={data ? formatCurrencyAmount(data.monthlyPayment, currency) : "—"}
          />
        }
        inputs={
          <>
            <WorkspaceHeader
              icon="car"
              iconColor="#4F46E5"
              title="Car Loan Calculator"
              subtitle="Calculate financed amount, sales tax, trade-in equity, and monthly payment"
              badge={{ label: "Auto Financing", tone: "indigo", Icon: Car }}
            />

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <NumericInput
                id="auto-price"
                label="Vehicle price"
                unit={spec.symbol}
                value={priceStr}
                onChange={(e) => setPriceStr(e.target.value)}
                error={!vPrice.valid ? vPrice.error : null}
              />
              <NumericInput
                id="auto-down"
                label="Down payment"
                unit={spec.symbol}
                value={downStr}
                onChange={(e) => setDownStr(e.target.value)}
                error={!vDown.valid ? vDown.error : null}
              />
              <NumericInput
                id="auto-trade"
                label="Trade-in value"
                unit={spec.symbol}
                value={tradeInStr}
                onChange={(e) => setTradeInStr(e.target.value)}
                error={!vTrade.valid ? vTrade.error : null}
              />
              <NumericInput
                id="auto-trade-loan"
                label="Outstanding trade-in loan"
                unit={spec.symbol}
                value={tradeLoanStr}
                onChange={(e) => setTradeLoanStr(e.target.value)}
                error={!vTradeLoan.valid ? vTradeLoan.error : null}
              />
              <NumericInput
                id="auto-tax"
                label="Sales tax"
                unit="%"
                value={taxStr}
                onChange={(e) => setTaxStr(e.target.value)}
                error={!vTax.valid ? vTax.error : null}
              />
              <NumericInput
                id="auto-reg"
                label="Registration / title fees"
                unit={spec.symbol}
                value={regFeeStr}
                onChange={(e) => setRegFeeStr(e.target.value)}
                error={!vReg.valid ? vReg.error : null}
              />
              <NumericInput
                id="auto-other"
                label="Other financed fees"
                unit={spec.symbol}
                value={otherFeeStr}
                onChange={(e) => setOtherFeeStr(e.target.value)}
                error={!vOther.valid ? vOther.error : null}
              />
              <NumericInput
                id="auto-rate"
                label="Annual interest rate"
                unit="%"
                value={rateStr}
                onChange={(e) => setRateStr(e.target.value)}
                error={!vRate.valid ? vRate.error : null}
              />
              <NumericInput
                id="auto-term"
                label="Term"
                unit="mo"
                allowDecimal={false}
                value={termMonthsStr}
                onChange={(e) => setTermMonthsStr(e.target.value)}
                error={!vTerm.valid ? vTerm.error : null}
              />
            </div>

            {outcome && !outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
          </>
        }
        results={
          <CalculatorResult
            primaryLabel="Estimated Monthly Payment"
            primaryTone="indigo"
            primaryValue={data ? formatCurrencyAmount(data.monthlyPayment, currency) : "—"}
            secondaryResults={
              data
                ? [
                    {
                      label: "Financed principal",
                      value: formatCurrencyAmount(data.financedPrincipal, currency),
                      tone: "primary",
                    },
                    {
                      label: "Sales tax",
                      value: formatCurrencyAmount(data.salesTaxAmount, currency),
                    },
                    {
                      label: "Total interest",
                      value: formatCurrencyAmount(data.totalInterest, currency),
                      tone: "negative",
                    },
                    {
                      label: "Total vehicle cost",
                      value: formatCurrencyAmount(data.totalVehicleCost, currency),
                    },
                  ]
                : []
            }
            criticalNotice={criticalNotice}
          />
        }
      />

      {data && data.schedule.length > 0 ? (
        <ScheduleTable
          title="Auto Loan Payment Schedule"
          csvFilename="car-loan-schedule.csv"
          columns={["Month", "Opening", "Payment", "Principal", "Interest", "Closing"]}
          rows={data.schedule.map((r) => [
            String(r.period),
            formatCurrencyAmount(r.openingBalance, currency),
            formatCurrencyAmount(r.totalPayment, currency),
            formatCurrencyAmount(r.principalPortion, currency),
            formatCurrencyAmount(r.interestPortion, currency),
            formatCurrencyAmount(r.closingBalance, currency),
          ])}
        />
      ) : null}
    </div>
  );
}
