import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HeroSearch } from "@/components/home/hero-search";
import { HeroSection } from "@/components/home/hero-section";
import { SearchResultsPage } from "@/components/search/search-results-page";
import { SAMPLE_CALCULATORS } from "@/data/calculators";
import type { CalculatorDefinition } from "@/types/calculator";

const pushMock = vi.fn();
let currentSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
  }),
  useSearchParams: () => currentSearchParams,
}));

const PUBLISHED_TEST_CALCULATORS: readonly CalculatorDefinition[] = SAMPLE_CALCULATORS.map(
  (calc) => ({
    ...calc,
    status: "published" as const,
  })
);

describe("Homepage Hero & Search Integration", () => {
  beforeEach(() => {
    pushMock.mockReset();
    currentSearchParams = new URLSearchParams();
    window.localStorage.clear();
  });

  it("renders hero heading, description, search form, and hides unavailable popular links", () => {
    render(<HeroSection calculators={SAMPLE_CALCULATORS} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Free Online Tools and Calculators" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Free calculators and unit converters for money, maths, health and study.")
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("Search calculators, converters and tools...")
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Search" })).toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Popular searches" })).not.toBeInTheDocument();
  });

  it("renders popular search links only for published tools", () => {
    render(<HeroSection calculators={PUBLISHED_TEST_CALCULATORS} />);

    const popularNav = screen.getByRole("navigation", { name: "Popular searches" });
    expect(popularNav).toBeInTheDocument();
    expect(screen.getByText(`${PUBLISHED_TEST_CALCULATORS.length} free`)).toBeVisible();
    expect(screen.getByRole("link", { name: "Percentage" })).toHaveAttribute(
      "href",
      "/calculators/mathematics/percentage-calculator"
    );
    expect(screen.getByRole("link", { name: "BMI" })).toHaveAttribute(
      "href",
      "/calculators/health/bmi-calculator"
    );
    expect(screen.getByRole("link", { name: "EMI" })).toHaveAttribute(
      "href",
      "/calculators/finance/emi-calculator"
    );
    expect(screen.queryByRole("link", { name: "Scientific" })).not.toBeInTheDocument();
  });

  it("supports typing, keyboard navigation, Escape dismissal, and search submission", async () => {
    const user = userEvent.setup();
    render(<HeroSearch calculators={PUBLISHED_TEST_CALCULATORS} />);

    const input = screen.getByRole("combobox", { name: "Search for a calculator" });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    await user.click(input);
    expect(await screen.findByRole("listbox")).toBeInTheDocument();

    await user.type(input, "emi");
    await waitFor(() => {
      expect(screen.getByRole("option", { name: /EMI Calculator/i })).toBeInTheDocument();
    });

    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("option", { name: /EMI Calculator/i })).toHaveAttribute(
      "aria-selected",
      "true"
    );

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    await user.keyboard("{Enter}");
    expect(pushMock).toHaveBeenCalledWith("/search?q=emi");
  });

  it("renders /search results page with query, result count, and empty state", async () => {
    const user = userEvent.setup();
    currentSearchParams = new URLSearchParams("q=nonexistenttool");

    render(<SearchResultsPage calculators={PUBLISHED_TEST_CALCULATORS} />);

    expect(screen.getByRole("heading", { level: 1, name: "Search results" })).toBeInTheDocument();
    expect(await screen.findByText("No calculators found.")).toBeInTheDocument();
    expect(screen.getByText("Try a different calculator name or keyword.")).toBeInTheDocument();

    const clearButton = screen.getByRole("button", { name: "Clear search" });
    await user.click(clearButton);
    expect(pushMock).toHaveBeenCalledWith("/search");
  });
});
