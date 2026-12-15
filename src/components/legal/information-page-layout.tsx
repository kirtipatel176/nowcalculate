import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { Container } from "@/components/shared/container";
import {
  getLegalNavItem,
  LEGAL_NAVIGATION_ITEMS,
  type LegalIconName,
} from "@/config/legal-navigation";
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from "@/lib/seo/structured-data";
import { LegalPageIcon } from "./legal-icons";
import { MobileLegalNavigation } from "./mobile-legal-navigation";

export interface TocItem {
  id: string;
  label: string;
}

interface InformationPageLayoutProps {
  currentId: string;
  title: string;
  description: string;
  icon: LegalIconName;
  iconColor: string;
  lastUpdated?: string;
  statusNote?: string;
  toc?: readonly TocItem[];
  relatedIds?: readonly string[];
  children: ReactNode;
}

const GROUP_LABELS: Record<"company" | "legal" | "support", string> = {
  company: "Company & Editorial",
  legal: "Legal & Policies",
  support: "Support & Directory",
};

export function InformationPageLayout({
  currentId,
  title,
  description,
  icon,
  iconColor,
  lastUpdated,
  statusNote,
  toc = [],
  relatedIds = [],
  children,
}: InformationPageLayoutProps) {
  const groups = (["company", "legal", "support"] as const).map((group) => ({
    group,
    label: GROUP_LABELS[group],
    items: LEGAL_NAVIGATION_ITEMS.filter((item) => item.group === group),
  }));

  const relatedItems =
    relatedIds.length > 0
      ? LEGAL_NAVIGATION_ITEMS.filter((item) => relatedIds.includes(item.id))
      : LEGAL_NAVIGATION_ITEMS.filter((item) => item.id !== currentId).slice(0, 4);

  const navItem = getLegalNavItem(currentId);
  const pageType =
    currentId === "about"
      ? "AboutPage"
      : currentId === "contact"
        ? "ContactPage"
        : "WebPage";

  return (
    <main id="main-content" className="py-5 md:py-8">
      {navItem ? (
        <>
          <JsonLd
            data={buildWebPageJsonLd({
              type: pageType,
              name: title,
              description,
              path: navItem.href,
              dateModified: lastUpdated,
            })}
          />
          <JsonLd
            data={buildBreadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: title, path: navItem.href },
            ])}
          />
        </>
      ) : null}
      <Container>
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-[13px] text-[var(--color-text-secondary)]">
          <Link href="/" className="hover:text-[var(--color-primary)] hover:underline">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="font-medium text-[var(--color-heading)]" aria-current="page">
            {title}
          </span>
        </nav>

        {/* Mobile navigation switcher */}
        <div className="mb-4 lg:hidden">
          <MobileLegalNavigation currentId={currentId} />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[216px_minmax(0,1fr)] xl:grid-cols-[216px_minmax(0,780px)_180px] xl:justify-between">
          {/* Desktop Left Sidebar */}
          <aside aria-label="Informational pages navigation" className="hidden lg:block">
            <nav className="sticky top-20 space-y-5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
              {groups.map(({ group, label, items }) => (
                <div key={group} className="space-y-1">
                  <p className="px-2.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--color-text-muted)]">
                    {label}
                  </p>
                  <ul className="space-y-0.5">
                    {items.map((item) => {
                      const isActive = item.id === currentId;
                      return (
                        <li key={item.id}>
                          <Link
                            href={item.href}
                            aria-current={isActive ? "page" : undefined}
                            className={`flex min-h-[36px] items-center rounded-[6px] px-2.5 py-1.5 text-[13.5px] transition-colors ${
                              isActive
                                ? "bg-[var(--color-selected-bg)] font-semibold text-[var(--color-primary)]"
                                : "text-[var(--color-text-secondary)] hover:bg-[var(--color-page-bg)] hover:text-[var(--color-heading)]"
                            }`}
                          >
                            {item.title}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>
          </aside>

          {/* Main Reading Area */}
          <article className="min-w-0 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6 md:p-7">
            <header className="border-b border-[var(--color-border)] pb-4">
              <div className="flex items-start gap-3">
                <LegalPageIcon icon={icon} color={iconColor} size={34} />
                <div className="min-w-0 flex-1">
                  <h1 className="text-[22px] font-semibold leading-[1.25] tracking-[-0.02em] text-[var(--color-heading)] md:text-[28px]">
                    {title}
                  </h1>
                  {lastUpdated ? (
                    <p className="mt-1 text-[12.5px] text-[var(--color-text-muted)]">
                      Last updated: {lastUpdated}
                    </p>
                  ) : null}
                </div>
              </div>
              <p className="mt-3 text-[14.5px] leading-[1.65] text-[var(--color-text-secondary)]">
                {description}
              </p>
              {statusNote ? (
                <div
                  role="note"
                  className="mt-3 rounded-[8px] border border-[#F59E0B]/40 bg-[#FFFBEB] px-3.5 py-2.5 text-[13.5px] leading-[1.55] text-[#92400E]"
                >
                  {statusNote}
                </div>
              ) : null}
            </header>

            {/* Mobile collapsible TOC */}
            {toc.length > 0 ? (
              <details className="mt-4 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-page-bg)] px-3.5 py-2.5 xl:hidden">
                <summary className="cursor-pointer text-[13.5px] font-semibold text-[var(--color-heading)]">
                  On this page
                </summary>
                <ul className="mt-2 space-y-1.5 border-t border-[var(--color-border)] pt-2 text-[13.5px]">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="block py-0.5 text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] hover:underline"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            ) : null}

            <div className="mt-6 space-y-6 text-[14.5px] leading-[1.7] text-[var(--color-heading)]">
              {children}
            </div>

            {/* Related Legal & Informational Links */}
            {relatedItems.length > 0 ? (
              <section
                aria-labelledby="related-policies-heading"
                className="mt-8 border-t border-[var(--color-border)] pt-6"
              >
                <h2
                  id="related-policies-heading"
                  className="text-[16px] font-semibold text-[var(--color-heading)]"
                >
                  Related Pages & Policies
                </h2>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {relatedItems.map((item) => (
                    <Link
                      key={item.id}
                      href={item.href}
                      className="flex items-center gap-3 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-page-bg)] p-3 transition-colors hover:border-[var(--color-primary)] hover:bg-[var(--color-selected-bg)]"
                    >
                      <LegalPageIcon icon={item.icon} color={item.iconColor} size={30} />
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold text-[var(--color-heading)]">
                          {item.title}
                        </p>
                        <p className="truncate text-[12.5px] text-[var(--color-text-secondary)]">
                          {item.description}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}
          </article>

          {/* Desktop Optional Right TOC */}
          {toc.length > 0 ? (
            <aside aria-label="Table of contents" className="hidden xl:block">
              <div className="sticky top-20 space-y-2 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--color-text-muted)]">
                  On this page
                </p>
                <ul className="space-y-1 text-[13px]">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="block rounded-[4px] py-1 text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] hover:underline"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          ) : null}
        </div>
      </Container>
    </main>
  );
}

export function PolicySection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-24 space-y-2.5">
      <h2
        id={`${id}-heading`}
        className="text-[17px] font-semibold leading-[1.35] text-[var(--color-heading)] md:text-[19px]"
      >
        {title}
      </h2>
      <div className="space-y-2.5 text-[var(--color-text-secondary)]">{children}</div>
    </section>
  );
}
