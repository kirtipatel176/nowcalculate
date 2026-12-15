"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { CALCULATORS } from "@/data/calculators";
import { getPublishedCalculators } from "@/lib/validation/registry";

const ISSUE_TYPES = [
  "Incorrect result",
  "Formula issue",
  "Unit conversion issue",
  "Mobile layout issue",
  "Broken link",
  "Accessibility issue",
  "Other issue",
] as const;

export function ErrorReportHelper() {
  const published = useMemo(() => getPublishedCalculators(CALCULATORS), []);

  const [calculatorId, setCalculatorId] = useState(published[0]?.id ?? "");
  const [pageUrl, setPageUrl] = useState("");
  const [issueType, setIssueType] = useState<string>(ISSUE_TYPES[0]);
  const [description, setDescription] = useState("");
  const [expectedResult, setExpectedResult] = useState("");
  const [actualResult, setActualResult] = useState("");
  const [sampleInputs, setSampleInputs] = useState("");
  const [copied, setCopied] = useState(false);

  const selectedCalc = published.find((c) => c.id === calculatorId);

  const formattedReport = [
    `Calculator: ${selectedCalc?.name ?? calculatorId}`,
    `Page URL: ${pageUrl || "(not provided)"}`,
    `Issue type: ${issueType}`,
    `Description: ${description || "(not provided)"}`,
    `Expected result: ${expectedResult || "(not provided)"}`,
    `Actual result: ${actualResult || "(not provided)"}`,
    `Non-sensitive sample inputs: ${sampleInputs || "(none)"}`,
  ].join("\n");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(formattedReport);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable
    }
  }

  return (
    <div className="space-y-4">
      <div
        role="note"
        className="rounded-[8px] border border-[#DC2626]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-[13.5px] text-[#991B1B]"
      >
        Do not include sensitive medical, financial, tax, or personally identifying details in an
        error report. Use non-sensitive example numbers only.
      </div>

      <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-page-bg)] p-4 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="err-calc-id"
              className="mb-1 block text-[13.5px] font-medium text-[var(--color-heading)]"
            >
              Calculator name
            </label>
            <select
              id="err-calc-id"
              value={calculatorId}
              onChange={(e) => setCalculatorId(e.target.value)}
              className="min-h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[15px] text-[var(--color-heading)]"
            >
              {published.map((calc) => (
                <option key={calc.id} value={calc.id}>
                  {calc.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="err-issue-type"
              className="mb-1 block text-[13.5px] font-medium text-[var(--color-heading)]"
            >
              Type of issue
            </label>
            <select
              id="err-issue-type"
              value={issueType}
              onChange={(e) => setIssueType(e.target.value)}
              className="min-h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[15px] text-[var(--color-heading)]"
            >
              {ISSUE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="err-url"
            className="mb-1 block text-[13.5px] font-medium text-[var(--color-heading)]"
          >
            Calculator page URL (optional)
          </label>
          <input
            id="err-url"
            type="url"
            value={pageUrl}
            onChange={(e) => setPageUrl(e.target.value)}
            placeholder="https://.../calculators/..."
            className="min-h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[15px] text-[var(--color-heading)]"
          />
        </div>

        <div>
          <label
            htmlFor="err-desc"
            className="mb-1 block text-[13.5px] font-medium text-[var(--color-heading)]"
          >
            Description
          </label>
          <textarea
            id="err-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what happened and how to reproduce the issue..."
            className="w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-[15px] text-[var(--color-heading)]"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="err-expected"
              className="mb-1 block text-[13.5px] font-medium text-[var(--color-heading)]"
            >
              Expected result
            </label>
            <input
              id="err-expected"
              type="text"
              value={expectedResult}
              onChange={(e) => setExpectedResult(e.target.value)}
              className="min-h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[15px] text-[var(--color-heading)]"
            />
          </div>
          <div>
            <label
              htmlFor="err-actual"
              className="mb-1 block text-[13.5px] font-medium text-[var(--color-heading)]"
            >
              Actual result
            </label>
            <input
              id="err-actual"
              type="text"
              value={actualResult}
              onChange={(e) => setActualResult(e.target.value)}
              className="min-h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[15px] text-[var(--color-heading)]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="err-inputs"
            className="mb-1 block text-[13.5px] font-medium text-[var(--color-heading)]"
          >
            Non-sensitive example inputs (optional)
          </label>
          <input
            id="err-inputs"
            type="text"
            value={sampleInputs}
            onChange={(e) => setSampleInputs(e.target.value)}
            placeholder="e.g., Principal = 10000, Rate = 5%, Term = 10 years"
            className="min-h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[15px] text-[var(--color-heading)]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-[12.5px] text-[var(--color-text-secondary)]">
            Static site mode: no data is transmitted automatically. Copy the formatted report below.
          </p>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] bg-[var(--color-primary)] px-4 text-[14px] font-medium text-white hover:bg-[var(--color-primary-hover)]"
          >
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? "Copied report" : "Copy error report"}
          </button>
        </div>
      </div>
    </div>
  );
}
