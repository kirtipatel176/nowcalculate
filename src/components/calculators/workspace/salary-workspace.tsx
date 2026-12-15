"use client";

import { useState } from "react";
import { Banknote } from "lucide-react";
import { calculateSalary, type PayFrequency } from "@/calculators/finance/salary";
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

export function SalaryWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [amountStr, setAmountStr] = useState("75000");
  const [payFreq, setPayFreq] = useState<PayFrequency>("annual");
  const [hoursStr, setHoursStr] = useState("40");
  const [weeksStr, setWeeksStr] = useState("52");
  const [bonusStr, setBonusStr] = useState("0");
  const [deductionsStr, setDeductionsStr] = useState("0");
  const [jurisdiction, setJurisdiction] = useState<"none" | "india">("none");

  const spec = getCurrencySpec(currency);

  const outcome = calculateSalary({
    amount: Number(amountStr),
    payFrequency: payFreq,
    hoursPerWeek: Number(hoursStr),
    weeksPerYear: Number(weeksStr),
    annualBonus: Number(bonusStr || "0"),
    annualPreTaxDeductions: Number(deductionsStr || "0"),
    jurisdiction,
  });

  const data = outcome.ok ? outcome.data : null;

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <UnitSelect
              id="sal-juris"
              label="Tax estimate jurisdiction"
              value={jurisdiction}
              onChange={(e) => {
                const next = e.target.value as "none" | "india";
                setJurisdiction(next);
                if (next === "india") setCurrency("INR");
              }}
              options={[
                { value: "none", label: "Universal Gross Conversion Only" },
                { value: "india", label: "India Net Take-Home (FY 2025–26)" },
              ]}
            />
          }
          right={<CurrencySelector id="sal-curr" value={currency} onChange={setCurrency} />}
        />
      }
      mobileSummary={
        <MobileLiveSummary
          primaryLabel={jurisdiction === "india" ? "Monthly Net Take-Home" : "Monthly Gross"}
          primaryTone="positive"
          primaryValue={
            data
              ? formatCurrencyAmount(
                  jurisdiction === "india" ? data.monthlyNetTakeHome : data.monthlyGross,
                  currency
                )
              : "—"
          }
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="banknote"
            iconColor="#15803D"
            title="Salary Calculator"
            subtitle="Convert annual, monthly, weekly, and hourly pay or estimate take-home"
            badge={{
              label: jurisdiction === "india" ? "India Take-Home" : "Gross Pay",
              tone: "positive",
              Icon: Banknote,
            }}
          />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <NumericInput
              id="sal-amt"
              label="Salary amount"
              unit={spec.symbol}
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
            />
            <UnitSelect
              id="sal-freq"
              label="Input frequency"
              value={payFreq}
              onChange={(e) => setPayFreq(e.target.value as PayFrequency)}
              options={[
                { value: "annual", label: "Annual" },
                { value: "monthly", label: "Monthly" },
                { value: "weekly", label: "Weekly" },
                { value: "hourly", label: "Hourly" },
              ]}
            />
            <NumericInput
              id="sal-hrs"
              label="Hours per week"
              unit="hrs"
              value={hoursStr}
              onChange={(e) => setHoursStr(e.target.value)}
            />
            <NumericInput
              id="sal-wks"
              label="Weeks per year"
              unit="wks"
              value={weeksStr}
              onChange={(e) => setWeeksStr(e.target.value)}
            />
            <NumericInput
              id="sal-bonus"
              label="Annual bonus"
              unit={spec.symbol}
              value={bonusStr}
              onChange={(e) => setBonusStr(e.target.value)}
            />
            <NumericInput
              id="sal-ded"
              label="Employee deductions (annual)"
              unit={spec.symbol}
              value={deductionsStr}
              onChange={(e) => setDeductionsStr(e.target.value)}
            />
          </div>

          {!outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel={
            jurisdiction === "india" ? "Estimated Monthly Take-Home" : "Annual Gross Salary"
          }
          primaryTone="positive"
          primaryValue={
            data
              ? formatCurrencyAmount(
                  jurisdiction === "india" ? data.monthlyNetTakeHome : data.annualGrossTotal,
                  currency
                )
              : "—"
          }
          secondaryResults={
            data
              ? [
                  {
                    label: "Annual gross total",
                    value: formatCurrencyAmount(data.annualGrossTotal, currency),
                  },
                  {
                    label: "Monthly gross",
                    value: formatCurrencyAmount(data.monthlyGross, currency),
                  },
                  {
                    label: "Weekly gross",
                    value: formatCurrencyAmount(data.weeklyGross, currency),
                  },
                  { label: "Hourly rate", value: formatCurrencyAmount(data.hourlyGross, currency) },
                  ...(jurisdiction === "india"
                    ? [
                        {
                          label: "Estimated income tax",
                          value: formatCurrencyAmount(data.estimatedTax, currency),
                          tone: "negative" as const,
                        },
                        {
                          label: "Annual net take-home",
                          value: formatCurrencyAmount(data.annualNetTakeHome, currency),
                          tone: "positive" as const,
                        },
                      ]
                    : []),
                ]
              : []
          }
          criticalNotice={criticalNotice}
        />
      }
    />
  );
}
