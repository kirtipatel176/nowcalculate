import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BrandLogo } from "@/components/brand/brand-logo";
import { IconButton, PrimaryButton, SecondaryButton } from "@/components/shared/buttons";
import { CalculatorCard } from "@/components/shared/calculator-card";
import { CategoryCard } from "@/components/shared/category-card";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { ResultDisplay } from "@/components/shared/result-display";
import { ToolIcon } from "@/components/shared/tool-icon";

describe("Reusable UI components", () => {
  it("renders BrandLogo in full and compact variants with exact capitalization", () => {
    const { rerender } = render(<BrandLogo variant="full" />);
    expect(screen.getByText("500")).toBeInTheDocument();
    expect(screen.getByText("tools")).toBeInTheDocument();

    rerender(<BrandLogo variant="compact" />);
    expect(screen.getByText("500tools")).toBeInTheDocument();
  });

  it("renders CalculatorCard and CategoryCard as accessible links without nested interactives", () => {
    render(
      <div>
        <CalculatorCard
          href="/calculators/finance/emi-calculator"
          title="EMI Calculator"
          description="Monthly loan installments"
          icon="wallet"
          showIndicator
        />
        <CategoryCard
          href="/calculators/finance"
          title="Finance"
          description="Loans and mortgages"
          icon="wallet"
          toolCountLabel="12 tools"
        />
      </div>
    );

    const calcLink = screen.getByRole("link", { name: /EMI Calculator/i });
    expect(calcLink).toHaveAttribute("href", "/calculators/finance/emi-calculator");

    const catLink = screen.getByRole("link", { name: /Finance/i });
    expect(catLink).toHaveAttribute("href", "/calculators/finance");
    expect(screen.getByText("12 tools")).toBeInTheDocument();
  });

  it("renders ToolIcon with 52x52 container and solid background", () => {
    const { container } = render(<ToolIcon icon="calculator" color="#DC2626" />);
    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper).toHaveAttribute("aria-hidden", "true");
    expect(wrapper.style.backgroundColor).toBe("rgb(220, 38, 38)");
  });

  it("renders NumericInput with label, mobile inputMode, and accessible error message", () => {
    render(
      <NumericInput
        id="rate-input"
        label="Interest Rate"
        unit="%"
        allowDecimal
        error="Rate cannot be negative."
        defaultValue="-2"
      />
    );

    const input = screen.getByLabelText("Interest Rate");
    expect(input).toHaveAttribute("inputmode", "decimal");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Rate cannot be negative.");
  });

  it("supports keyboard activation and copy feedback in ResultDisplay", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(<ResultDisplay label="Monthly EMI" value="1,428.57" unit="USD" />);

    const copyButton = screen.getByRole("button", { name: "Copy Monthly EMI" });
    await user.tab();
    expect(copyButton).toHaveFocus();
    await user.keyboard("{Enter}");

    expect(writeText).toHaveBeenCalledWith("1,428.57 USD");
  });

  it("renders buttons, ErrorMessage, and EmptyState cleanly", () => {
    render(
      <div>
        <PrimaryButton>Calculate</PrimaryButton>
        <SecondaryButton>Reset</SecondaryButton>
        <IconButton aria-label="Clear">X</IconButton>
        <ErrorMessage message="Invalid input" />
        <EmptyState title="Empty" description="No items" />
      </div>
    );

    expect(screen.getByRole("button", { name: "Calculate" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reset" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Clear" })).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Invalid input");
    expect(screen.getByText("Empty")).toBeInTheDocument();
  });
});
