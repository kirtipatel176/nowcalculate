import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { evaluateBasicExpression } from "@/calculators/core/basic-calculator";
import { BasicCalculator } from "@/components/calculators/basic/basic-calculator";

describe("Basic calculator arithmetic engine", () => {
  it("evaluates core arithmetic, precedence, and floating-point precision accurately", () => {
    expect(evaluateBasicExpression("2 + 3")).toEqual({ ok: true, value: "5", formatted: "5" });
    expect(evaluateBasicExpression("10 - 4")).toEqual({ ok: true, value: "6", formatted: "6" });
    expect(evaluateBasicExpression("6 × 7")).toEqual({ ok: true, value: "42", formatted: "42" });
    expect(evaluateBasicExpression("20 ÷ 4")).toEqual({ ok: true, value: "5", formatted: "5" });
    expect(evaluateBasicExpression("0.1 + 0.2")).toEqual({
      ok: true,
      value: "0.3",
      formatted: "0.3",
    });
    expect(evaluateBasicExpression("2 + 3 × 4")).toEqual({
      ok: true,
      value: "14",
      formatted: "14",
    });
  });

  it("handles contextual and standalone percentage operations consistently", () => {
    expect(evaluateBasicExpression("10%")).toEqual({ ok: true, value: "0.1", formatted: "0.1" });
    expect(evaluateBasicExpression("200 + 10%")).toEqual({
      ok: true,
      value: "220",
      formatted: "220",
    });
    expect(evaluateBasicExpression("200 − 10%")).toEqual({
      ok: true,
      value: "180",
      formatted: "180",
    });
    expect(evaluateBasicExpression("200 × 10%")).toEqual({
      ok: true,
      value: "20",
      formatted: "20",
    });
  });

  it("returns controlled errors for division by zero and invalid expressions", () => {
    expect(evaluateBasicExpression("10 ÷ 0")).toEqual({
      ok: false,
      error: "Cannot divide by zero.",
    });
    expect(evaluateBasicExpression("10 +")).toEqual({
      ok: false,
      error: "Invalid expression.",
    });
  });
});

describe("BasicCalculator UI component", () => {
  it("supports button clicks, AC, backspace, sign toggle, copy, and error recovery", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(<BasicCalculator />);

    await user.click(screen.getByRole("button", { name: "2" }));
    await user.click(screen.getByRole("button", { name: "Add" }));
    await user.click(screen.getByRole("button", { name: "3" }));
    await user.click(screen.getByRole("button", { name: "Multiply" }));
    await user.click(screen.getByRole("button", { name: "4" }));
    await user.click(screen.getByRole("button", { name: "Equals" }));

    // Handheld immediate-execution: (2 + 3) * 4 = 20
    expect(screen.getByLabelText("Calculator result")).toHaveTextContent("20");

    await user.click(screen.getByRole("button", { name: "Copy result" }));
    expect(writeText).toHaveBeenCalledWith("20");

    // Sign toggle & backspace
    await user.click(screen.getByRole("button", { name: "Toggle positive or negative sign" }));
    expect(screen.getByLabelText("Calculator result")).toHaveTextContent("-20");
    await user.click(screen.getByRole("button", { name: "Backspace" }));
    expect(screen.getByLabelText("Calculator result")).toHaveTextContent("-2");

    // Division by zero & recovery
    await user.click(screen.getByRole("button", { name: "All clear" }));
    await user.click(screen.getByRole("button", { name: "1" }));
    await user.click(screen.getByRole("button", { name: "0" }));
    await user.click(screen.getByRole("button", { name: "Divide" }));
    await user.click(screen.getByRole("button", { name: "0" }));
    await user.click(screen.getByRole("button", { name: "Equals" }));

    expect(screen.getByLabelText("Calculator result")).toHaveTextContent("Cannot divide by zero.");

    await user.click(screen.getByRole("button", { name: "7" }));
    expect(screen.getByLabelText("Calculator result")).toHaveTextContent("7");
  });

  it("supports physical keyboard input when calculator workspace is focused", async () => {
    const user = userEvent.setup();
    render(<BasicCalculator />);

    const workspace = screen.getByLabelText("Basic calculator workspace");
    workspace.focus();
    await user.keyboard("6*7=");

    expect(screen.getByLabelText("Calculator result")).toHaveTextContent("42");
  });
});
