"use client";

import { useRouter } from "next/navigation";
import { LEGAL_NAVIGATION_ITEMS } from "@/config/legal-navigation";

export function MobileLegalNavigation({ currentId }: { currentId: string }) {
  const router = useRouter();

  return (
    <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
      <label
        htmlFor="mobile-legal-nav"
        className="mb-1.5 block text-[12px] font-semibold uppercase tracking-[0.04em] text-[var(--color-text-muted)]"
      >
        Browse Informational & Legal Pages
      </label>
      <select
        id="mobile-legal-nav"
        value={currentId}
        onChange={(e) => {
          const target = LEGAL_NAVIGATION_ITEMS.find((item) => item.id === e.target.value);
          if (target) {
            router.push(target.href);
          }
        }}
        className="min-h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-page-bg)] px-3 text-[15px] font-medium text-[var(--color-heading)]"
      >
        <optgroup label="Company & Editorial">
          {LEGAL_NAVIGATION_ITEMS.filter((i) => i.group === "company").map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </optgroup>
        <optgroup label="Legal & Policies">
          {LEGAL_NAVIGATION_ITEMS.filter((i) => i.group === "legal").map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </optgroup>
        <optgroup label="Support & Directory">
          {LEGAL_NAVIGATION_ITEMS.filter((i) => i.group === "support").map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </optgroup>
      </select>
    </div>
  );
}
