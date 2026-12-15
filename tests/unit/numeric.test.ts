import { describe, expect, it } from "vitest";
import { formatCalculatorNumber } from "@/lib/formatting/number";
import { validateNumericInput } from "@/lib/validation/numeric";

describe("Numeric input validation", () => {
  it("accepts valid positive decimals and comma-grouped numbers", () => {
    expect(validateNumericInput("12,500.75", { required: true })).toEqual({
      valid: true,
      value: 12500.75,
      error: null,
    });
  });

  it("rejects empty values when required", () => {
    const result = validateNumericInput("   ", { required: true, label: "Amount" });
    expect(result.valid).toBe(false);
    expect(result.error).toBe("Amount is required.");
  });

  it("rejects negative numbers unless allowNegative is true", () => {
    const rejected = validateNumericInput("-5", { label: "Rate" });
    expect(rejected.valid).toBe(false);
    expect(rejected.error).toBe("Rate cannot be negative.");

    const accepted = validateNumericInput("-5", { allowNegative: true, label: "Rate" });
    expect(accepted).toEqual({ valid: true, value: -5, error: null });
  });

  it("rejects decimals when allowDecimal is false", () => {
    const result = validateNumericInput("3.5", { allowDecimal: false, label: "Years" });
    expect(result.valid).toBe(false);
    expect(result.error).toBe("Years must be a whole number.");
  });

  it("enforces min and max bounds", () => {
    expect(validateNumericInput("0", { min: 1, label: "Tenure" }).valid).toBe(false);
    expect(validateNumericInput("101", { max: 100, label: "Percentage" }).valid).toBe(false);
  });
});

describe("Number formatting", () => {
  it("formats finite numbers cleanly and returns em-dash for non-finite values", () => {
    expect(formatCalculatorNumber(1234.567)).toBe("1,234.567");
    expect(formatCalculatorNumber(Number.NaN)).toBe("—");
    expect(formatCalculatorNumber(Number.POSITIVE_INFINITY)).toBe("—");
    expect(formatCalculatorNumber(null)).toBe("—");
  });
});
