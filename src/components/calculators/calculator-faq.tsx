"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { EducationSectionIcon } from "@/config/parameter-icons";
import type { FaqItem } from "@/types/calculator";

interface CalculatorFaqProps {
  items: readonly FaqItem[];
}

export function CalculatorFaq({ items }: CalculatorFaqProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (items.length === 0) {
    return null;
  }

  return (
    <section id="faq" aria-labelledby="calculator-faq-heading" className="scroll-mt-20 space-y-2.5">
      <h2 id="calculator-faq-heading" className="calc-section-heading flex items-center gap-2">
        <EducationSectionIcon id="faq" />
        <span>Frequently asked questions</span>
      </h2>

      <div className="divide-y divide-[var(--color-border)] rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 md:px-4">
        {items.map((item, idx) => {
          const isOpen = openIndex === idx;
          const panelId = `calc-faq-panel-${idx}`;
          const btnId = `calc-faq-btn-${idx}`;

          return (
            <div key={item.question}>
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex((prev) => (prev === idx ? null : idx))}
                className="flex min-h-[44px] w-full items-center justify-between gap-3 py-2.5 text-left text-[14px] font-medium text-[var(--color-text-primary)] hover:text-[var(--color-primary)]"
              >
                <span>{item.question}</span>
                <ChevronDown
                  size={16}
                  strokeWidth={2}
                  aria-hidden="true"
                  className={`shrink-0 text-[var(--color-text-secondary)] transition-transform duration-150 ${
                    isOpen ? "rotate-180 text-[var(--color-primary)]" : ""
                  }`}
                />
              </button>
              <div
                id={panelId}
                role="region"
                aria-labelledby={btnId}
                className={
                  isOpen
                    ? "pb-3 text-[14px] leading-[1.5] text-[var(--color-text-secondary)] md:text-[13px]"
                    : "hidden"
                }
              >
                {item.answer}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
