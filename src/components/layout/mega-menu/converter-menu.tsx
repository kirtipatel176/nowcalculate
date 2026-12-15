import Link from "next/link";
import { getToolIconEntry } from "@/config/icons";
import { CONVERTER_CATEGORIES, getPublishedConverterCategories } from "@/config/navigation";
import type { ConverterCategoryItem } from "@/types/navigation";

interface ConverterMenuProps {
  onNavigate?: () => void;
  converters?: readonly ConverterCategoryItem[];
}

export function ConverterMenu({
  onNavigate,
  converters = CONVERTER_CATEGORIES,
}: ConverterMenuProps) {
  const publishedConverters =
    converters === CONVERTER_CATEGORIES
      ? getPublishedConverterCategories()
      : converters.filter((item) => item.status === "published");

  return (
    <div className="space-y-3">
      <p className="text-[13px] font-semibold text-[var(--color-text-secondary)]">
        Unit Converters
      </p>

      {publishedConverters.length > 0 ? (
        <ul className="grid max-h-[60vh] grid-cols-1 gap-1.5 overflow-y-auto md:grid-cols-3 lg:grid-cols-4">
          {publishedConverters.map((item) => {
            const iconEntry = getToolIconEntry(item.icon);
            const IconComponent = iconEntry.icon;
            return (
              <li key={item.slug}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  className="flex min-h-[44px] items-center gap-3 rounded-[8px] px-2.5 py-2 transition-colors duration-150 hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)]"
                >
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: item.iconColor }}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-white"
                  >
                    <IconComponent size={16} strokeWidth={2} />
                  </span>
                  <span className="truncate text-[14px] font-medium text-[var(--color-text-primary)]">
                    {item.name}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3 text-[13px] text-[var(--color-text-secondary)]">
          Unit converter categories (Length, Weight, Temperature, Area, Volume, and more) will
          appear here as converter pages are published.
        </p>
      )}
    </div>
  );
}
