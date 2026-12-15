export interface ContentNavItem {
  id: string;
  label: string;
}

interface CalculatorContentNavProps {
  items: readonly ContentNavItem[];
}

export function CalculatorContentNav({ items }: CalculatorContentNavProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label="Calculator sections"
      className="flex items-center gap-1 overflow-x-auto border-b border-[var(--color-border)] pb-px"
    >
      {items.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          className="inline-flex min-h-[44px] shrink-0 items-center border-b-2 border-transparent px-3 text-[13px] font-medium whitespace-nowrap text-[var(--color-text-secondary)] transition-colors duration-150 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}
