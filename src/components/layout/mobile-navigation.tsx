"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  BookOpen,
  Bookmark,
  Calculator,
  ChevronDown,
  ChevronRight,
  Globe,
  History,
  Home,
  Languages,
  LayoutGrid,
  Search,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { getToolIconEntry } from "@/config/icons";
import {
  getPublishedConverterCategories,
  getPublishedDiscoverLinks,
  getPublishedLanguages,
  getPublishedMobileNavItems,
  isRouteActive,
} from "@/config/navigation";
import { CATEGORIES } from "@/data/categories";
import { cn } from "@/lib/utils";
import { getCategoryHref, getPublishedCategories } from "@/lib/published-tools";

export function MobileNavigation() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [calculatorsOpen, setCalculatorsOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [convertersOpen, setConvertersOpen] = useState(false);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const publishedMobileItems = getPublishedMobileNavItems();
  const hasRoute = (id: string) => publishedMobileItems.some((item) => item.id === id);

  const publishedCategories = getPublishedCategories(CATEGORIES);
  const publishedConverters = getPublishedConverterCategories();
  const publishedDiscoverLinks = getPublishedDiscoverLinks();
  const languages = getPublishedLanguages();

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const frame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        window.requestAnimationFrame(() => {
          buttonRef.current?.focus();
        });
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  function handleClose() {
    setIsOpen(false);
    window.requestAnimationFrame(() => {
      buttonRef.current?.focus();
    });
  }

  function handleOpenSearch() {
    setIsOpen(false);
    window.requestAnimationFrame(() => {
      window.dispatchEvent(new CustomEvent("500tools:open-search"));
    });
  }

  const homeActive = isRouteActive(pathname, "/");

  return (
    <div className="@min-[1024px]/site-header:hidden">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="mobile-navigation-drawer"
        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] text-[var(--color-text-primary)] transition-colors duration-150 hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)]"
      >
        {isOpen ? (
          <X size={20} strokeWidth={2} aria-hidden="true" />
        ) : (
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <line x1="4" y1="9" x2="20" y2="9" />
            <line x1="4" y1="15" x2="15" y2="15" />
          </svg>
        )}
      </button>

      {isOpen ? (
        <div
          className="fixed inset-0 z-50 bg-black/35"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              handleClose();
            }
          }}
        >
          <div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="ml-auto flex h-full w-full max-w-sm flex-col bg-[var(--color-surface)] pb-[env(safe-area-inset-bottom)]"
          >
            <div className="flex h-[56px] items-center justify-between border-b border-[var(--color-border)] px-4 md:h-[60px]">
              <Link
                href="/"
                onClick={() => setIsOpen(false)}
                aria-label="500tools home"
                className="inline-flex min-h-[44px] items-center rounded-[8px]"
              >
                <BrandLogo variant="full" />
              </Link>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleOpenSearch}
                  aria-label="Search calculators"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] text-[var(--color-text-primary)] transition-colors duration-150 hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)]"
                >
                  <Search size={20} strokeWidth={2} aria-hidden="true" />
                </button>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={handleClose}
                  aria-label="Close navigation menu"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] text-[var(--color-text-primary)] transition-colors duration-150 hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)]"
                >
                  <X size={20} strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            </div>

            <nav aria-label="Mobile primary navigation" className="flex-1 overflow-y-auto p-4">
              <ul className="space-y-1">
                <li>
                  <Link
                    href="/"
                    onClick={() => setIsOpen(false)}
                    aria-current={homeActive ? "page" : undefined}
                    className={cn(
                      "flex min-h-[48px] items-center gap-3 rounded-[10px] px-3.5 text-[15px] font-medium transition-colors duration-150",
                      homeActive
                        ? "bg-[var(--color-selected-bg)] text-[var(--color-primary)]"
                        : "text-[var(--color-text-primary)] hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)]"
                    )}
                  >
                    <Home
                      size={18}
                      strokeWidth={2}
                      aria-hidden="true"
                      style={{ color: "#2563EB" }}
                    />
                    <span>Home</span>
                  </Link>
                </li>

                <li>
                  <button
                    type="button"
                    aria-expanded={calculatorsOpen}
                    aria-controls="mobile-calculators-accordion"
                    onClick={() => setCalculatorsOpen((prev) => !prev)}
                    className="flex min-h-[48px] w-full items-center justify-between rounded-[10px] px-3.5 text-[15px] font-medium text-[var(--color-text-primary)] transition-colors duration-150 hover:bg-[var(--color-selected-bg)]"
                  >
                    <span className="flex items-center gap-3">
                      <Calculator
                        size={18}
                        strokeWidth={2}
                        aria-hidden="true"
                        style={{ color: "#DC2626" }}
                      />
                      <span>All Calculators</span>
                    </span>
                    <ChevronRight
                      size={18}
                      strokeWidth={2}
                      aria-hidden="true"
                      className={cn(
                        "text-[var(--color-text-secondary)] transition-transform duration-150",
                        calculatorsOpen ? "rotate-90" : ""
                      )}
                    />
                  </button>
                  {calculatorsOpen ? (
                    <div id="mobile-calculators-accordion" className="mt-1 pl-4">
                      {publishedDiscoverLinks.length > 0 ? (
                        <ul className="space-y-1">
                          {publishedDiscoverLinks.map((link) => (
                            <li key={link.id}>
                              <Link
                                href={link.href}
                                onClick={() => setIsOpen(false)}
                                className="flex min-h-[44px] items-center rounded-[8px] px-3 text-[14px] text-[var(--color-text-primary)] hover:bg-[var(--color-selected-bg)]"
                              >
                                {link.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="px-3 py-2 text-[13px] text-[var(--color-text-secondary)]">
                          Published calculator directories will appear here in upcoming phases.
                        </p>
                      )}
                    </div>
                  ) : null}
                </li>

                <li>
                  <button
                    type="button"
                    aria-expanded={categoriesOpen}
                    aria-controls="mobile-categories-accordion"
                    onClick={() => setCategoriesOpen((prev) => !prev)}
                    className="flex min-h-[48px] w-full items-center justify-between rounded-[10px] px-3.5 text-[15px] font-medium text-[var(--color-text-primary)] transition-colors duration-150 hover:bg-[var(--color-selected-bg)]"
                  >
                    <span className="flex items-center gap-3">
                      <LayoutGrid
                        size={18}
                        strokeWidth={2}
                        aria-hidden="true"
                        style={{ color: "#7C3AED" }}
                      />
                      <span>Categories</span>
                    </span>
                    <ChevronDown
                      size={18}
                      strokeWidth={2}
                      aria-hidden="true"
                      className={cn(
                        "text-[var(--color-text-secondary)] transition-transform duration-150",
                        categoriesOpen ? "rotate-180" : ""
                      )}
                    />
                  </button>
                  {categoriesOpen ? (
                    <div id="mobile-categories-accordion" className="mt-1 pl-4">
                      {publishedCategories.length > 0 ? (
                        <ul className="space-y-1">
                          {publishedCategories.map((category) => {
                            const IconComponent = getToolIconEntry(category.icon).icon;
                            return (
                              <li key={category.slug}>
                                <Link
                                  href={getCategoryHref(category)}
                                  onClick={() => setIsOpen(false)}
                                  className="flex min-h-[44px] items-center gap-3 rounded-[8px] px-3 text-[14px] text-[var(--color-text-primary)] hover:bg-[var(--color-selected-bg)]"
                                >
                                  <span
                                    aria-hidden="true"
                                    style={{ backgroundColor: category.iconColor }}
                                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] text-white"
                                  >
                                    <IconComponent size={15} strokeWidth={2} />
                                  </span>
                                  <span>{category.name}</span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      ) : (
                        <p className="px-3 py-2 text-[13px] text-[var(--color-text-secondary)]">
                          Published categories will appear here in upcoming phases.
                        </p>
                      )}
                    </div>
                  ) : null}
                </li>

                <li>
                  <button
                    type="button"
                    aria-expanded={convertersOpen}
                    aria-controls="mobile-converters-accordion"
                    onClick={() => setConvertersOpen((prev) => !prev)}
                    className="flex min-h-[48px] w-full items-center justify-between rounded-[10px] px-3.5 text-[15px] font-medium text-[var(--color-text-primary)] transition-colors duration-150 hover:bg-[var(--color-selected-bg)]"
                  >
                    <span className="flex items-center gap-3">
                      <ArrowLeftRight
                        size={18}
                        strokeWidth={2}
                        aria-hidden="true"
                        style={{ color: "#0E7490" }}
                      />
                      <span>Converters</span>
                    </span>
                    <ChevronRight
                      size={18}
                      strokeWidth={2}
                      aria-hidden="true"
                      className={cn(
                        "text-[var(--color-text-secondary)] transition-transform duration-150",
                        convertersOpen ? "rotate-90" : ""
                      )}
                    />
                  </button>
                  {convertersOpen ? (
                    <div id="mobile-converters-accordion" className="mt-1 pl-4">
                      {publishedConverters.length > 0 ? (
                        <ul className="space-y-1">
                          {publishedConverters.map((item) => (
                            <li key={item.slug}>
                              <Link
                                href={item.href}
                                onClick={() => setIsOpen(false)}
                                className="flex min-h-[44px] items-center rounded-[8px] px-3 text-[14px] text-[var(--color-text-primary)] hover:bg-[var(--color-selected-bg)]"
                              >
                                {item.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="px-3 py-2 text-[13px] text-[var(--color-text-secondary)]">
                          Unit converters will appear here as converter pages are published.
                        </p>
                      )}
                    </div>
                  ) : null}
                </li>

                {hasRoute("formulas") ? (
                  <li>
                    <Link
                      href="/formulas"
                      onClick={() => setIsOpen(false)}
                      className="flex min-h-[48px] items-center justify-between rounded-[10px] px-3.5 text-[15px] font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-selected-bg)]"
                    >
                      <span className="flex items-center gap-3">
                        <BookOpen
                          size={18}
                          strokeWidth={2}
                          aria-hidden="true"
                          style={{ color: "#15803D" }}
                        />
                        <span>Formulas</span>
                      </span>
                      <ChevronRight
                        size={18}
                        strokeWidth={2}
                        aria-hidden="true"
                        className="text-[var(--color-text-secondary)]"
                      />
                    </Link>
                  </li>
                ) : null}

                {hasRoute("countries") ? (
                  <li>
                    <Link
                      href="/countries"
                      onClick={() => setIsOpen(false)}
                      className="flex min-h-[48px] items-center justify-between rounded-[10px] px-3.5 text-[15px] font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-selected-bg)]"
                    >
                      <span className="flex items-center gap-3">
                        <Globe
                          size={18}
                          strokeWidth={2}
                          aria-hidden="true"
                          style={{ color: "#4F46E5" }}
                        />
                        <span>Country Calculators</span>
                      </span>
                      <ChevronRight
                        size={18}
                        strokeWidth={2}
                        aria-hidden="true"
                        className="text-[var(--color-text-secondary)]"
                      />
                    </Link>
                  </li>
                ) : null}
              </ul>

              <div className="mt-4 border-t border-[var(--color-border)] pt-4 space-y-1">
                {hasRoute("favorites") ? (
                  <Link
                    href="/favorites"
                    onClick={() => setIsOpen(false)}
                    className="flex min-h-[48px] items-center gap-3 rounded-[10px] px-3.5 text-[15px] font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-selected-bg)]"
                  >
                    <Bookmark
                      size={18}
                      strokeWidth={2}
                      aria-hidden="true"
                      style={{ color: "#2563EB" }}
                    />
                    <span>Saved Calculators</span>
                  </Link>
                ) : null}

                {hasRoute("recent") ? (
                  <Link
                    href="/recent"
                    onClick={() => setIsOpen(false)}
                    className="flex min-h-[48px] items-center gap-3 rounded-[10px] px-3.5 text-[15px] font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-selected-bg)]"
                  >
                    <History
                      size={18}
                      strokeWidth={2}
                      aria-hidden="true"
                      style={{ color: "#EA580C" }}
                    />
                    <span>Recently Used</span>
                  </Link>
                ) : null}

                <div className="flex min-h-[48px] items-center gap-3 px-3.5 text-[15px] font-medium text-[var(--color-text-primary)]">
                  <Languages
                    size={18}
                    strokeWidth={2}
                    aria-hidden="true"
                    style={{ color: "#475569" }}
                  />
                  <span>Language — {languages[0]?.nativeLabel ?? "English"}</span>
                </div>
              </div>
            </nav>
          </div>
        </div>
      ) : null}
    </div>
  );
}
