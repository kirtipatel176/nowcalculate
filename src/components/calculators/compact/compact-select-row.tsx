"use client";

import { InfoTooltip } from "@/components/shared/info-tooltip";
import { ParameterIcon, type ParameterIconId } from "@/config/parameter-icons";

export interface SelectOptionItem {
  value: string;
  label: string;
}

interface CompactSelectRowProps {
  id: string;
  label: string;
  icon: ParameterIconId;
  value: string;
  onChange: (value: string) => void;
  options: readonly SelectOptionItem[];
  tooltip?: string;
}

export function CompactSelectRow({
  id,
  label,
  icon,
  value,
  onChange,
  options,
  tooltip,
}: CompactSelectRowProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-1.5">
        <ParameterIcon id={icon} size={17} />
        <label
          htmlFor={id}
          className="text-[13px] font-medium text-[var(--color-text-primary)] md:text-[14px]"
        >
          {label}
        </label>
        {tooltip ? <InfoTooltip label={label} content={tooltip} /> : null}
      </div>

      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[44px] w-[142px] shrink-0 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[14px] font-medium text-[var(--color-text-primary)] focus:border-[var(--color-primary)] focus:outline-none sm:w-[162px] md:min-h-[40px]"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
