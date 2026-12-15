import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DesktopNavigation } from "@/components/layout/desktop-navigation";
import { CategoryMenu } from "@/components/layout/mega-menu/category-menu";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { isRouteActive } from "@/config/navigation";
import { CATEGORIES } from "@/data/categories";

vi.mock("next/navigation", () => ({
  usePathname: () => "/calculators/finance/emi-calculator",
  useRouter: () => ({ push: vi.fn() }),
}));

describe("Navigation and Header", () => {
  it("highlights active routes including nested calculator paths", () => {
    expect(isRouteActive("/", "/")).toBe(true);
    expect(isRouteActive("/calculators/finance/emi-calculator", "/")).toBe(false);
    expect(isRouteActive("/calculators/finance/emi-calculator", "/calculators")).toBe(true);
  });

  it("renders SiteHeader with brand link, desktop nav, search trigger, and mobile menu button", () => {
    render(<SiteHeader />);
    expect(screen.getByRole("link", { name: "500tools home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("button", { name: "Search calculators" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open navigation menu" })).toBeInTheDocument();
  });

  it("opens mega menu dropdowns, closes on Escape and outside click, and restores focus", async () => {
    const user = userEvent.setup();
    render(<DesktopNavigation />);

    const categoriesBtn = screen.getByRole("button", { name: "Categories" });
    await user.click(categoriesBtn);
    expect(categoriesBtn).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Calculator Categories")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(categoriesBtn).toHaveAttribute("aria-expanded", "false");
    expect(categoriesBtn).toHaveFocus();

    await user.click(categoriesBtn);
    expect(categoriesBtn).toHaveAttribute("aria-expanded", "true");
    fireEvent.mouseDown(document.body);
    expect(categoriesBtn).toHaveAttribute("aria-expanded", "false");
  });

  it("filters published categories inside CategoryMenu when more than 8 are published", async () => {
    const user = userEvent.setup();
    const publishedCategories = CATEGORIES.map((c) => ({ ...c, status: "published" as const }));
    render(<CategoryMenu categories={publishedCategories} />);

    const filterInput = screen.getByLabelText("Filter categories");
    await user.type(filterInput, "Finance");
    expect(screen.getByText("Finance and Banking")).toBeInTheDocument();
    expect(screen.queryByText("Energy and Solar")).not.toBeInTheDocument();
  });

  it("opens MobileNavigation drawer, toggles accordions, and closes on Escape", async () => {
    const user = userEvent.setup();
    render(<MobileNavigation />);

    const openBtn = screen.getByRole("button", { name: "Open navigation menu" });
    await user.click(openBtn);

    expect(screen.getByRole("dialog", { name: "Mobile navigation" })).toBeInTheDocument();
    const catAccordion = screen.getByRole("button", { name: "Categories" });
    await user.click(catAccordion);
    expect(catAccordion).toHaveAttribute("aria-expanded", "true");

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Mobile navigation" })).not.toBeInTheDocument();
  });
});
