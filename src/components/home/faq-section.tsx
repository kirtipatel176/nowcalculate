"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { cn } from "@/lib/utils";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "is-free",
    question: "Is 500tools free to use?",
    answer:
      "Yes. All available calculators, unit converters, and formula guides on 500tools are free to use without a subscription.",
  },
  {
    id: "account-required",
    question: "Do I need to create an account?",
    answer:
      "No. You can use every calculator and converter immediately without registering, signing in, or sharing personal details.",
  },
  {
    id: "results-stored",
    question: "Are calculator results stored?",
    answer:
      "All calculations run locally inside your browser. Personal financial inputs, health entries, and calculation results are never transmitted or permanently stored. Only non-sensitive preferences, favorite IDs, and recently visited tool identifiers can be saved locally in browser storage.",
  },
  {
    id: "mobile-support",
    question: "Can I use 500tools on my phone?",
    answer:
      "Yes. Every calculator keypad, input field, and directory page is designed for desktop, tablet, and mobile screens with large touch targets.",
  },
  {
    id: "find-calculator",
    question: "How do I find a specific calculator?",
    answer:
      "Use the universal search bar on the homepage, press Command+K or Ctrl+K anywhere on the site, or browse by category and unit converter.",
  },
  {
    id: "accuracy",
    question: "Are calculator results accurate?",
    answer:
      "Calculators use documented formulas, Decimal.js precision where appropriate, and clearly stated assumptions. Financial, health, and mathematical estimates are provided for informational use and do not replace qualified professional advice.",
  },
] as const;

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  function toggleItem(id: string) {
    setOpenId((current) => (current === id ? null : id));
  }

  return (
    <section aria-labelledby="faq-heading" className="py-4 md:py-5">
      <Container>
        <div className="space-y-3">
          <SectionHeading
            id="faq-heading"
            title="Frequently asked questions"
            description="Common questions about privacy, calculation accuracy, and platform access."
          />

          <div className="divide-y divide-[var(--color-border)] rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)]">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              const buttonId = `faq-button-${item.id}`;

              return (
                <div key={item.id}>
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(item.id)}
                      className="flex min-h-[52px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left text-[15px] font-semibold text-[var(--color-text-primary)] transition-colors duration-150 hover:text-[var(--color-primary)] md:text-[16px]"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        size={18}
                        strokeWidth={2}
                        aria-hidden="true"
                        className={cn(
                          "shrink-0 text-[var(--color-text-secondary)] transition-transform duration-150",
                          isOpen ? "rotate-180 text-[var(--color-primary)]" : ""
                        )}
                      />
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    hidden={!isOpen}
                    className="px-5 pb-4 text-[14px] leading-[1.6] text-[var(--color-text-secondary)] md:text-[15px]"
                  >
                    {item.answer}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
