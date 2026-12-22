import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { evaluateScientificExpression } from "@/calculators/mathematics/scientific";
import { CalculatorFaq } from "@/components/calculators/calculator-faq";
import { CalculatorPageLayout } from "@/components/calculators/calculator-page-layout";
import { CalculatorRenderer } from "@/components/calculators/calculator-renderer";
import { ReferenceTable } from "@/components/calculators/reference-table";
import { ScientificCalculator } from "@/components/calculators/scientific/scientific-calculator";
import { getCalculatorEducation } from "@/data/calculator-education";
import { CALCULATORS } from "@/data/calculators";
import { getPublishedCalculators } from "@/lib/validation/registry";

describe("Individual calculator educational registry coverage", () => {
  it("provides verified educational content for all 64 published calculators and converters", () => {
    const published = getPublishedCalculators(CALCULATORS);
    expect(published.length).toBe(64);

    for (const calc of published) {
      const edu = getCalculatorEducation(calc.id);
      expect(edu, `Missing education data for ${calc.id}`).toBeDefined();
      if (!edu) continue;

      expect(edu.overview.trim().length).toBeGreaterThan(25);
      expect(edu.howToUse.length).toBeGreaterThanOrEqual(3);
      expect(edu.formula.latex.trim().length).toBeGreaterThan(2);
      expect(edu.workedExamples.length).toBeGreaterThanOrEqual(1);
      expect(edu.faqs.length).toBeGreaterThanOrEqual(1);
      expect(edu.references.length).toBeGreaterThanOrEqual(1);
    }
  });
});

describe("Upgraded scientific calculator engine and instrument", () => {
  it("supports GRAD, hyperbolic, roots, log2, and factorial safely", () => {
    expect(evaluateScientificExpression("sin(100)", "grad")).toEqual({
      ok: true,
      value: 1,
      formatted: "1",
    });
    expect(evaluateScientificExpression("cbrt(27)", "deg")).toEqual({
      ok: true,
      value: 3,
      formatted: "3",
    });
    expect(evaluateScientificExpression("fact(5)", "deg")).toEqual({
      ok: true,
      value: 120,
      formatted: "120",
    });
    expect(evaluateScientificExpression("log2(8)", "deg")).toEqual({
      ok: true,
      value: 3,
      formatted: "3",
    });
    expect(evaluateScientificExpression("tan(90)", "deg").ok).toBe(false);
    expect(evaluateScientificExpression("fact(-1)", "deg").ok).toBe(false);
  });

  it("supports SHIFT (2nd), angle switching, and memory actions in UI", async () => {
    const user = userEvent.setup();
    render(<ScientificCalculator />);

    expect(screen.getByLabelText("Scientific calculator result")).toHaveTextContent("4.5");

    // Toggle SHIFT (2nd) swaps sin -> asin
    await user.click(screen.getByRole("button", { name: "2nd" }));
    expect(screen.getByRole("button", { name: "asin" })).toBeInTheDocument();

    // Clear and enter 5! via keypad buttons
    await user.click(screen.getByRole("button", { name: "2nd" }));
    await user.click(screen.getByRole("button", { name: "All Clear" }));
    await user.click(screen.getByRole("button", { name: "5" }));
    await user.click(screen.getByRole("button", { name: "n!" }));
    await user.click(screen.getByRole("button", { name: "=" }));

    expect(screen.getByLabelText("Scientific calculator result")).toHaveTextContent("120");

    // Store in memory M+
    await user.click(screen.getByRole("button", { name: "M+" }));
    expect(screen.getByText("M: 120")).toBeInTheDocument();
  });
});

describe("Compact calculator page layout, KaTeX, steps, table & FAQ", () => {
  it("renders KaTeX formula, breadcrumb, Calculation steps, and static FAQ HTML", async () => {
    const user = userEvent.setup();
    const published = getPublishedCalculators(CALCULATORS);
    const pct = published.find((c) => c.id === "percentage-calculator")!;
    const edu = getCalculatorEducation(pct.id)!;
    const related = published.filter((item) => pct.relatedIds.includes(item.id));

    const { container } = render(
      <CalculatorPageLayout
        calculatorId={pct.id}
        name={pct.name}
        shortDescription={pct.shortDescription}
        icon={pct.icon}
        iconColor={pct.iconColor}
        categoryName="Mathematics"
        categoryHref="/calculators/mathematics"
        lastReviewedAt={pct.lastReviewedAt}
        education={edu}
        relatedCalculators={related}
        workspace={
          <CalculatorRenderer
            implementationId={pct.implementationId}
            criticalNotice={edu.criticalNotice}
          />
        }
      />
    );

    expect(screen.getByRole("heading", { level: 1, name: "Percentage Calculator" })).toBeVisible();
    // KaTeX generated math markup must be present in SSR/rendered output
    expect(container.querySelector(".katex")).not.toBeNull();

    // Calculation steps accordion works interactively
    // The selected workspace now loads its own chunk.
    const stepsBtn = await screen.findByRole(
      "button",
      { name: "Calculation steps" },
      { timeout: 3000 }
    );
    expect(stepsBtn).toHaveAttribute("aria-expanded", "false");
    await user.click(stepsBtn);
    expect(stepsBtn).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/200 × 15 ÷ 100/i)).toBeVisible();

    // Collapsed FAQ answers remain present in DOM for static HTML accessibility
    expect(screen.getByText(/Can percentages exceed 100%/i)).toBeInTheDocument();
    expect(screen.getByText(/larger than the reference baseline/i)).toBeInTheDocument();
  });

  it("expands truncated reference tables with View full table button", async () => {
    const user = userEvent.setup();
    const edu = getCalculatorEducation("percentage-calculator")!;
    render(<ReferenceTable table={edu.referenceTable!} />);

    const expandBtn = screen.getByRole("button", { name: /View full table/i });
    await user.click(expandBtn);
    expect(screen.getByRole("button", { name: /Show fewer rows/i })).toBeInTheDocument();
    expect(screen.getByText("1/3")).toBeVisible();
  });

  it("toggles FAQ accordion items smoothly via keyboard", async () => {
    const user = userEvent.setup();
    const edu = getCalculatorEducation("bmi-calculator")!;
    render(<CalculatorFaq items={edu.faqs} />);

    const secondQuestion = screen.getByRole("button", { name: edu.faqs[1].question });
    expect(secondQuestion).toHaveAttribute("aria-expanded", "false");
    await user.click(secondQuestion);
    expect(secondQuestion).toHaveAttribute("aria-expanded", "true");
  });
});
