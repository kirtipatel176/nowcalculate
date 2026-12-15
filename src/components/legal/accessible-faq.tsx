"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
}

export function AccessibleFAQ({ items }: { items: readonly FaqEntry[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="divide-y divide-[var(--color-border)] rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)]">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${item.id}`}
              onClick={() => setOpenId((cur) => (cur === item.id ? null : item.id))}
              className="flex min-h-[48px] w-full items-center justify-between gap-3 px-4 py-3 text-left text-[15px] font-semibold text-[var(--color-heading)] hover:bg-[var(--color-page-bg)]"
            >
              <span>{item.question}</span>
              <ChevronDown
                size={18}
                aria-hidden="true"
                className={cn(
                  "shrink-0 text-[var(--color-text-secondary)] transition-transform duration-150",
                  isOpen ? "rotate-180" : ""
                )}
              />
            </button>
            <div
              id={`faq-panel-${item.id}`}
              hidden={!isOpen}
              className="px-4 pb-4 text-[14.5px] leading-[1.65] text-[var(--color-text-secondary)]"
            >
              {item.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
