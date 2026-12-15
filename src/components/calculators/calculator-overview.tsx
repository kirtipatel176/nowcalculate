import { EducationSectionIcon } from "@/config/parameter-icons";
import type { ScientificModeGuide } from "@/types/calculator";

interface CalculatorOverviewProps {
  name: string;
  overview: string;
  scientificQuickGuide?: readonly ScientificModeGuide[];
  keyboardShortcuts?: readonly { keys: string; action: string }[];
}

export function CalculatorOverview({
  name,
  overview,
  scientificQuickGuide,
  keyboardShortcuts,
}: CalculatorOverviewProps) {
  return (
    <div id="overview" className="scroll-mt-20 space-y-2.5">
      <h2 className="calc-section-heading flex items-center gap-2">
        <EducationSectionIcon id="about" />
        <span>About the {name}</span>
      </h2>
      <p className="calc-body text-[var(--color-text-secondary)]">{overview}</p>

      {scientificQuickGuide && scientificQuickGuide.length > 0 ? (
        <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
          {scientificQuickGuide.map((item) => (
            <div
              key={item.title}
              className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] px-3 py-2"
            >
              <h3 className="text-[13px] font-semibold text-[var(--color-text-primary)]">
                {item.title}
              </h3>
              <p className="mt-0.5 text-[12px] leading-[1.45] text-[var(--color-text-secondary)]">
                {item.summary}
              </p>
            </div>
          ))}
        </div>
      ) : null}

      {keyboardShortcuts && keyboardShortcuts.length > 0 ? (
        <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] px-3 py-2">
          <h3 className="text-[13px] font-semibold text-[var(--color-text-primary)]">
            Keyboard shortcuts
          </h3>
          <ul className="mt-1 space-y-1 text-[12px] text-[var(--color-text-secondary)]">
            {keyboardShortcuts.map((shortcut) => (
              <li key={shortcut.keys}>
                <kbd className="rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--color-text-primary)]">
                  {shortcut.keys}
                </kbd>{" "}
                — {shortcut.action}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
