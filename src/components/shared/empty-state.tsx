import { cn } from "@/lib/utils";

interface EmptyStateProps {
  title: string;
  description: string;
  className?: string;
}

export function EmptyState({ title, description, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center",
        className
      )}
    >
      <p className="type-card-title">{title}</p>
      <p className="type-description mx-auto mt-1.5 max-w-md">{description}</p>
    </div>
  );
}
