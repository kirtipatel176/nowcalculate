"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, LayoutGrid } from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { Container } from "@/components/shared/container";
import { getToolIconEntry } from "@/config/icons";
import { SITE_CONFIG } from "@/config/site";
import { CATEGORIES } from "@/data/categories";
import { cn } from "@/lib/utils";
import { getCategoryHref, getPublishedCategories } from "@/lib/published-tools";

interface FooterLink {
  label: string;
  href: string;
}

interface FooterGroup {
  id: string;
  title: string;
  links: readonly FooterLink[];
}

const FOOTER_GROUPS: readonly FooterGroup[] = [
  {
    id: "tools",
    title: "Tools",
    links: [
      { label: "All Calculators", href: "/calculators" },
      { label: "Categories", href: "/categories" },
      { label: "Popular Calculators", href: "/popular" },
      { label: "Unit Converters", href: "/converters" },
      { label: "Formulas", href: "/formulas" },
    ],
  },
  {
    id: "company",
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Contact Us", href: "/contact" },
      { label: "Editorial Policy", href: "/editorial-policy" },
      { label: "Calculation Methodology", href: "/methodology" },
      { label: "Accuracy and Corrections", href: "/corrections" },
    ],
  },
  {
    id: "legal",
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms and Conditions", href: "/terms-and-conditions" },
      { label: "Disclaimer", href: "/disclaimer" },
      { label: "Cookie Policy", href: "/cookie-policy" },
      { label: "Advertising Policy", href: "/advertising-policy" },
      { label: "Accessibility", href: "/accessibility" },
    ],
  },
  {
    id: "support",
    title: "Support",
    links: [
      { label: "Frequently Asked Questions", href: "/faq" },
      { label: "Request a Calculator", href: "/request-calculator" },
      { label: "Report an Error", href: "/report-error" },
      { label: "Sitemap", href: "/sitemap" },
    ],
  },
] as const;

export function SiteFooter() {
  const [openGroupId, setOpenGroupId] = useState<string | null>(null);
  const currentYear = new Date().getFullYear();
  const publishedCategories = getPublishedCategories(CATEGORIES);

  function toggleGroup(id: string) {
    setOpenGroupId((current) => (current === id ? null : id));
  }

  return (
    <footer className="@container/site-footer border-t border-[var(--color-border)] bg-[var(--color-surface)]">
      <Container>
        <div className="py-7 @min-[768px]/site-footer:py-9">
          <div className="grid grid-cols-1 gap-8 @min-[1024px]/site-footer:grid-cols-12">
            {/* Left brand & tagline column */}
            <div className="space-y-4 @min-[1024px]/site-footer:col-span-4">
              <p className="text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--color-text-primary)] @min-[768px]/site-footer:text-[26px]">
                Everyday tools.
                <br />
                One place.
              </p>

              <Link
                href="/"
                aria-label={`${SITE_CONFIG.name} home`}
                className="inline-flex min-h-[44px] items-center rounded-[8px]"
              >
                <BrandLogo variant="full" />
              </Link>

              <p className="max-w-xs text-[13px] leading-[1.55] text-[var(--color-text-secondary)]">
                Free online calculators, converters and everyday utilities for everyone.
              </p>
            </div>

            {/* Right desktop & tablet area: 3-column Calculator Categories + 3-column utility links */}
            <div className="hidden space-y-8 @min-[768px]/site-footer:block @min-[1024px]/site-footer:col-span-8">
              <div className="space-y-3">
                <p className="text-[14px] font-semibold text-[var(--color-text-primary)]">
                  Calculator Categories
                </p>
                <ul className="grid grid-cols-2 gap-x-6 gap-y-2 @min-[1024px]/site-footer:grid-cols-3">
                  {publishedCategories.slice(0, 11).map((cat) => {
                    const Icon = getToolIconEntry(cat.icon).icon;
                    return (
                      <li key={cat.slug}>
                        <Link
                          href={getCategoryHref(cat)}
                          className="group inline-flex min-h-[44px] max-w-full items-center gap-2.5 text-[14px] text-[var(--color-text-secondary)] transition-colors duration-150 hover:text-[var(--color-primary)]"
                        >
                          <Icon
                            size={16}
                            strokeWidth={2}
                            aria-hidden="true"
                            className="shrink-0 text-[var(--color-primary)]"
                          />
                          <span className="min-w-0 break-words">{cat.name}</span>
                        </Link>
                      </li>
                    );
                  })}
                  <li>
                    <Link
                      href="/categories"
                      className="group inline-flex min-h-[44px] max-w-full items-center gap-2.5 text-[14px] font-medium text-[var(--color-text-primary)] transition-colors duration-150 hover:text-[var(--color-primary)]"
                    >
                      <LayoutGrid
                        size={16}
                        strokeWidth={2}
                        aria-hidden="true"
                        className="shrink-0 text-[var(--color-primary)]"
                      />
                      <span>All Categories</span>
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-6 border-t border-[var(--color-border)] pt-6 @min-[1024px]/site-footer:grid-cols-4">
                {FOOTER_GROUPS.map((group) => (
                  <div key={group.id} className="space-y-2.5">
                    <p className="text-[14px] font-semibold text-[var(--color-text-primary)]">
                      {group.title}
                    </p>
                    <ul className="space-y-1.5">
                      {group.links.map((link) => (
                        <li key={link.href}>
                          <Link
                            href={link.href}
                            className="inline-flex min-h-[44px] max-w-full items-center text-[14px] text-[var(--color-text-secondary)] transition-colors duration-150 hover:text-[var(--color-primary)]"
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Mobile expandable accordion groups */}
            <div className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)] @min-[768px]/site-footer:hidden">
              <div>
                <button
                  type="button"
                  aria-expanded={openGroupId === "categories"}
                  aria-controls="footer-panel-categories"
                  onClick={() => toggleGroup("categories")}
                  className="flex min-h-[48px] w-full items-center justify-between py-3 text-left text-[15px] font-semibold text-[var(--color-text-primary)]"
                >
                  <span>Calculator Categories</span>
                  <ChevronDown
                    size={18}
                    strokeWidth={2}
                    aria-hidden="true"
                    className={cn(
                      "text-[var(--color-text-secondary)] transition-transform duration-150",
                      openGroupId === "categories" ? "rotate-180" : ""
                    )}
                  />
                </button>
                <div
                  id="footer-panel-categories"
                  hidden={openGroupId !== "categories"}
                  className="pb-3"
                >
                  <ul className="space-y-1">
                    {publishedCategories.slice(0, 11).map((cat) => {
                      const Icon = getToolIconEntry(cat.icon).icon;
                      return (
                        <li key={cat.slug}>
                          <Link
                            href={getCategoryHref(cat)}
                            className="flex min-h-[44px] items-center gap-2.5 text-[14px] text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
                          >
                            <Icon
                              size={16}
                              strokeWidth={2}
                              aria-hidden="true"
                              className="shrink-0 text-[var(--color-primary)]"
                            />
                            <span>{cat.name}</span>
                          </Link>
                        </li>
                      );
                    })}
                    <li>
                      <Link
                        href="/categories"
                        className="flex min-h-[44px] items-center gap-2.5 text-[14px] font-medium text-[var(--color-text-primary)] hover:text-[var(--color-primary)]"
                      >
                        <LayoutGrid
                          size={16}
                          strokeWidth={2}
                          aria-hidden="true"
                          className="shrink-0 text-[var(--color-primary)]"
                        />
                        <span>All Categories</span>
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>

              {FOOTER_GROUPS.map((group) => {
                const isOpen = openGroupId === group.id;
                const panelId = `footer-panel-${group.id}`;
                return (
                  <div key={group.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleGroup(group.id)}
                      className="flex min-h-[48px] w-full items-center justify-between py-3 text-left text-[15px] font-semibold text-[var(--color-text-primary)]"
                    >
                      <span>{group.title}</span>
                      <ChevronDown
                        size={18}
                        strokeWidth={2}
                        aria-hidden="true"
                        className={cn(
                          "text-[var(--color-text-secondary)] transition-transform duration-150",
                          isOpen ? "rotate-180" : ""
                        )}
                      />
                    </button>
                    <div id={panelId} hidden={!isOpen} className="pb-3">
                      <ul className="space-y-1">
                        {group.links.map((link) => (
                          <li key={link.href}>
                            <Link
                              href={link.href}
                              className="flex min-h-[44px] items-center text-[14px] text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
                            >
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-6 text-[13px] text-[var(--color-text-secondary)]">
            <p>© {currentYear} {SITE_CONFIG.name}. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/financial-disclaimer" className="hover:text-[var(--color-primary)] hover:underline">
                Financial Disclaimer
              </Link>
              <Link href="/medical-disclaimer" className="hover:text-[var(--color-primary)] hover:underline">
                Medical Disclaimer
              </Link>
              <Link href="/cookie-policy#manage" className="hover:text-[var(--color-primary)] hover:underline">
                Cookie Preferences
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  );
}
