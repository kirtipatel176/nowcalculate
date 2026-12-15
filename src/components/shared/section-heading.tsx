import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  id?: string;
  title: string;
  description?: string;
  as?: "h2" | "h3";
  className?: string;
}

export function SectionHeading({
  id,
  title,
  description,
  as = "h2",
  className,
}: SectionHeadingProps) {
  const HeadingTag = as;
  const headingClass = as === "h2" ? "type-h2" : "type-h3";

  return (
    <div className={cn("space-y-1.5", className)}>
      <HeadingTag id={id} className={headingClass}>
        {title}
      </HeadingTag>
      {description ? <p className="type-description max-w-2xl">{description}</p> : null}
    </div>
  );
}
