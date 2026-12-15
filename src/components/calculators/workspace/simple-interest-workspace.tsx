"use client";

import { useState } from "react";
import { Percent } from "lucide-react";
import {
  calculateSimpleInterest,
  type SimpleInterestSolveFor,
  type SimpleInterestTimeUnit,
} from "@/calculators/finance/simple-interest";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import {
  CalculatorToolbar,
  CurrencySelector,
} from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { UnitSelect } from "@/components/shared/unit-select";
import {
  formatCurrencyAmount,
  getCurrencySpec,
  type CurrencyCode,
} from "@/lib/calculation/currency";
import { formatNumber } from "@/lib/formatting/number";

export function SimpleInterestWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [solveFor, setSolveFor] = useState<SimpleInterestSolveFor>("interest");
  const [principalStr, setPrincipalStr] = useState("10000");
  const [rateStr, setRateStr] = useState("5");
  const [durationStr, setDurationStr] = useState("3");
  const [durationUnit, setDurationUnit] = useState<SimpleInterestTimeUnit>("years");
  const [interestStr, setInterestStr] = useState("1500");

  const spec = getCurrencySpec(currency);

  const outcome = calculateSimpleInterest({
    solveFor,
    principal: Number(principalStr),
    annualRatePercent: Number(rateStr),
    durationValue: Number(durationStr),
    durationUnit,
    interestAmount: Number(interestStr),
  });

  const data = outcome.ok ? outcome.data : null;

  let primaryLabel = "Simple Interest (I)";
  let primaryValue = "—";
  if (data) {
    if (solveFor === "interest") primaryValue = formatCurrencyAmount(data.interest, currency);
    else if (solveFor === "principal") {
      primaryLabel = "Required Principal (P)";
      primaryValue = formatCurrencyAmount(data.principal, currency);
    } else if (solveFor === "rate") {
      primaryLabel = "Annual Interest Rate (r)";
      primaryValue = `${formatNumber(data.annualRatePercent, 4)}%`;
    } else {
      primaryLabel = "Duration (t in years)";
      primaryValue = `${formatNumber(data.timeYears, 4)} years`;
    }
  }

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <UnitSelect
              id="si-solve"
              label="Solve for"
              value={solveFor}
              onChange={(e) => setSolveFor(e.target.value as SimpleInterestSolveFor)}
              options={[
                { value: "interest", label: "Interest (I = P·r·t)" },
                { value: "principal", label: "Principal (P)" },
                { value: "rate", label: "Interest Rate (r %)" },
                { value: "time", label: "Time Duration (t)" },
              ]}
            />
          }
          right={<CurrencySelector id="si-curr" value={currency} onChange={setCurrency} />}
        />
      }
      mobileSummary={<MobileLiveSummary primaryLabel={primaryLabel} primaryValue={primaryValue} />}
      inputs={
        <>
          <WorkspaceHeader
            icon="percent"
            iconColor="#EA580C"
            title="Simple Interest Calculator"
            subtitle="Solve I = P × r × t for interest, principal, rate, or time without compounding"
            badge={{ label: "Linear Interest", tone: "warning", Icon: Percent }}
          />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {solveFor !== "principal" ? (
              <NumericInput
                id="si-prin"
                label="Principal (P)"
                unit={spec.symbol}
                value={principalStr}
                onChange={(e) => setPrincipalStr(e.target.value)}
              />
            ) : null}
            {solveFor !== "rate" ? (
              <NumericInput
                id="si-rate"
                label="Annual rate (r)"
                unit="%"
                value={rateStr}
                onChange={(e) => setRateStr(e.target.value)}
              />
            ) : null}
            {solveFor !== "interest" ? (
              <NumericInput
                id="si-int"
                label="Interest amount (I)"
                unit={spec.symbol}
                value={interestStr}
                onChange={(e) => setInterestStr(e.target.value)}
              />
            ) : null}
            {solveFor !== "time" ? (
              <>
                <NumericInput
                  id="si-dur"
                  label="Time duration"
                  value={durationStr}
                  onChange={(e) => setDurationStr(e.target.value)}
                />
                <UnitSelect
                  id="si-unit"
                  label="Time unit"
                  value={durationUnit}
                  onChange={(e) => setDurationUnit(e.target.value as SimpleInterestTimeUnit)}
                  options={[
                    { value: "years", label: "Years" },
                    { value: "months", label: "Months (÷12)" },
                    { value: "days", label: "Days (Actual/365)" },
                  ]}
                />
              </>
            ) : null}
          </div>

          {!outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel={primaryLabel}
          primaryTone="primary"
          primaryValue={primaryValue}
          secondaryResults={
            data
              ? [
                  {
                    label: "Total Final Amount (A = P + I)",
                    value: formatCurrencyAmount(data.finalAmount, currency),
                    tone: "positive",
                  },
                  { label: "Principal", value: formatCurrencyAmount(data.principal, currency) },
                  {
                    label: "Simple Interest",
                    value: formatCurrencyAmount(data.interest, currency),
                  },
                  { label: "Time (years)", value: `${formatNumber(data.timeYears, 4)} yr` },
                ]
              : []
          }
          criticalNotice={criticalNotice}
        />
      }
    />
  );
}
