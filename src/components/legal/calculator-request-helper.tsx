"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Copy, Check } from "lucide-react";
import { CALCULATORS } from "@/data/calculators";
import { CATEGORIES } from "@/data/categories";
import {
  getCalculatorHref,
  getPublishedCalculators,
  getPublishedCategories,
} from "@/lib/validation/registry";

export function CalculatorRequestHelper() {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("finance");
  const [purpose, setPurpose] = useState("");
  const [parameters, setParameters] = useState("");
  const [details, setDetails] = useState("");
  const [copied, setCopied] = useState(false);

  const publishedCalculators = useMemo(() => getPublishedCalculators(CALCULATORS), []);
  const publishedCategories = useMemo(() => getPublishedCategories(CATEGORIES), []);

  const matches = useMemo(() => {
    const q = name.trim().toLowerCase();
    if (q.length < 2) return [];
    return publishedCalculators
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.keywords.some((k) => k.toLowerCase().includes(q))
      )
      .slice(0, 5);
  }, [name, publishedCalculators]);

  const formattedSummary = [
    `Calculator Request: ${name || "(unnamed)"}`,
    `Category: ${category}`,
    `What it should calculate: ${purpose || "(not specified)"}`,
    `Suggested parameters: ${parameters || "(not specified)"}`,
    `Additional details: ${details || "(none)"}`,
  ].join("\n");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(formattedSummary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-page-bg)] p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="req-calc-name"
              className="mb-1 block text-[13.5px] font-medium text-[var(--color-heading)]"
            >
              Calculator name
            </label>
            <input
              id="req-calc-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Depreciation Calculator"
              className="min-h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[15px] text-[var(--color-heading)]"
            />
          </div>

          <div>
            <label
              htmlFor="req-calc-cat"
              className="mb-1 block text-[13.5px] font-medium text-[var(--color-heading)]"
            >
              Category
            </label>
            <select
              id="req-calc-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="min-h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[15px] text-[var(--color-heading)]"
            >
              {publishedCategories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {matches.length > 0 ? (
          <div className="mt-3 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
            <p className="text-[13px] font-semibold text-[var(--color-heading)]">
              Existing calculators that may already help:
            </p>
            <ul className="mt-1.5 space-y-1">
              {matches.map((calc) => (
                <li key={calc.id}>
                  <Link
                    href={getCalculatorHref(calc)}
                    className="text-[13.5px] font-medium text-[var(--color-primary)] hover:underline"
                  >
                    {calc.name}
                  </Link>
                  <span className="text-[12.5px] text-[var(--color-text-secondary)]">
                    {" "}
                    — {calc.shortDescription}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-3 space-y-3">
          <div>
            <label
              htmlFor="req-calc-purpose"
              className="mb-1 block text-[13.5px] font-medium text-[var(--color-heading)]"
            >
              What should the calculator calculate?
            </label>
            <textarea
              id="req-calc-purpose"
              rows={2}
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Describe the formula or output you need..."
              className="w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-[15px] text-[var(--color-heading)]"
            />
          </div>

          <div>
            <label
              htmlFor="req-calc-params"
              className="mb-1 block text-[13.5px] font-medium text-[var(--color-heading)]"
            >
              Suggested input parameters
            </label>
            <input
              id="req-calc-params"
              type="text"
              value={parameters}
              onChange={(e) => setParameters(e.target.value)}
              placeholder="e.g., Asset cost, salvage value, useful life (years)"
              className="min-h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[15px] text-[var(--color-heading)]"
            />
          </div>

          <div>
            <label
              htmlFor="req-calc-details"
              className="mb-1 block text-[13.5px] font-medium text-[var(--color-heading)]"
            >
              Additional details or reference standard (optional)
            </label>
            <textarea
              id="req-calc-details"
              rows={2}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Any regional standard or edge case to support..."
              className="w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-[15px] text-[var(--color-heading)]"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12.5px] text-[var(--color-text-secondary)]">
            500tools is a static site with no backend submission endpoint. Copy your formatted
            request below to send once a support channel is published.
          </p>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] bg-[var(--color-primary)] px-4 text-[14px] font-medium text-white hover:bg-[var(--color-primary-hover)]"
          >
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? "Copied summary" : "Copy request summary"}
          </button>
        </div>
      </div>
    </div>
  );
}
