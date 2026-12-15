import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { FaqSection } from "@/components/home/faq-section";
import { PopularCalculators } from "@/components/home/popular-calculators";
import { RecentlyUsedSection } from "@/components/home/recently-used-section";
import { SiteFooter } from "@/components/layout/site-footer";
import { STORAGE_KEYS } from "@/lib/storage/browser-storage";

describe("Homepage sections & Footer", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("filters popular calculators by category tab", async () => {
    const user = userEvent.setup();
    render(<PopularCalculators />);

    expect(screen.getByRole("link", { name: /EMI Calculator/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /BMI Calculator/i })).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Health" }));
    expect(screen.getByRole("link", { name: /BMI Calculator/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /EMI Calculator/i })).not.toBeInTheDocument();
  });

  it("renders RecentlyUsedSection only with valid published IDs and clears history", async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<RecentlyUsedSection />);
    expect(container.firstChild).toBeNull();

    window.localStorage.setItem(
      STORAGE_KEYS.recent,
      JSON.stringify(["emi-calculator", "mortgage-calculator", "unknown-id"])
    );
    rerender(<RecentlyUsedSection />);

    // Wait for effect hydration
    expect(await screen.findByRole("heading", { name: "Recently used" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /EMI Calculator/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Mortgage Calculator/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /unknown-id/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear history" }));
    await waitFor(() => {
      expect(screen.queryByRole("heading", { name: "Recently used" })).not.toBeInTheDocument();
    });
  });

  it("toggles FAQ accordion items accessibly", async () => {
    const user = userEvent.setup();
    render(<FaqSection />);

    const secondQuestion = screen.getByRole("button", {
      name: "Do I need to create an account?",
    });
    expect(secondQuestion).toHaveAttribute("aria-expanded", "false");

    await user.click(secondQuestion);
    expect(secondQuestion).toHaveAttribute("aria-expanded", "true");
  });

  it("renders SiteFooter with 500tools brand and dynamic copyright year", () => {
    render(<SiteFooter />);
    const year = String(new Date().getFullYear());
    expect(
      screen.getByText(new RegExp(`© ${year} 500tools\\. All rights reserved\\.`))
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute(
      "href",
      "/privacy-policy"
    );
  });
});
