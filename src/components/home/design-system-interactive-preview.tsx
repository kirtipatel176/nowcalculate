"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { IconButton, PrimaryButton, SecondaryButton } from "@/components/shared/buttons";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { ResultDisplay } from "@/components/shared/result-display";
import { UnitSelect, type UnitOption } from "@/components/shared/unit-select";
import { formatCalculatorNumber } from "@/lib/formatting/number";
import { validateNumericInput } from "@/lib/validation/numeric";

const MASS_UNITS: readonly UnitOption[] = [
  { value: "kg", label: "Kilograms (kg)" },
  { value: "lbs", label: "Pounds (lbs)" },
  { value: "g", label: "Grams (g)" },
];

export function DesignSystemInteractivePreview() {
  const [rawAmount, setRawAmount] = useState("125000");
  const [unit, setUnit] = useState("kg");

  const validation = validateNumericInput(rawAmount, {
    required: true,
    min: 0,
    allowDecimal: true,
    allowNegative: false,
    label: "Principal amount",
  });

  const formattedResult =
    validation.valid && validation.value !== null
      ? formatCalculatorNumber(validation.value, { maximumFractionDigits: 4 })
      : "—";

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <NumericInput
          id="preview-amount"
          label="Principal amount (live validation)"
          unit="USD"
          value={rawAmount}
          onChange={(event) => setRawAmount(event.target.value)}
          error={validation.error}
          hint="Try entering a negative number or letters to verify error state."
        />
        <UnitSelect
          id="preview-unit"
          label="Measurement unit"
          value={unit}
          onChange={(event) => setUnit(event.target.value)}
          options={MASS_UNITS}
          hint="Accessible native select with 44px touch target."
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <NumericInput
          id="preview-integer"
          label="Loan tenure (whole years)"
          allowDecimal={false}
          defaultValue="20"
          unit="yrs"
          hint="Uses numeric mobile keyboard."
        />
        <NumericInput
          id="preview-disabled"
          label="Disabled input state"
          defaultValue="100"
          disabled
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <ResultDisplay label="Formatted Output" value={formattedResult} unit={unit} />
        <ResultDisplay label="Long Precision Output" value="9876543210.123456789" unit="units" />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <PrimaryButton onClick={() => setRawAmount("250000")}>Reset to 250,000</PrimaryButton>
        <SecondaryButton onClick={() => setRawAmount("")}>Trigger Required Error</SecondaryButton>
        <PrimaryButton disabled>Disabled Primary</PrimaryButton>
        <IconButton aria-label="Search calculators">
          <Search size={18} strokeWidth={2} />
        </IconButton>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <ErrorMessage message="Enter a valid non-negative number to compute the result." />
        <EmptyState
          title="No saved calculators yet"
          description="Favorite calculators and recent tools will appear here when added."
        />
      </div>
    </div>
  );
}
