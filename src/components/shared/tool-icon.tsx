import { getToolIconEntry, type ToolIconId } from "@/config/icons";
import { cn } from "@/lib/utils";

interface ToolIconProps {
  icon: ToolIconId;
  color?: string;
  compact?: boolean;
  size?: "directory" | "compact" | "feature";
  className?: string;
}

export function ToolIcon({
  icon,
  color,
  compact = false,
  size = "directory",
  className,
}: ToolIconProps) {
  const entry = getToolIconEntry(icon);
  const IconComponent = entry.icon;
  const backgroundColor = color ?? entry.defaultColor;

  const isFeature = size === "feature" && !compact;

  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center text-white",
        isFeature
          ? "h-[40px] w-[40px] rounded-[8px] md:h-[44px] md:w-[44px]"
          : "h-[30px] w-[30px] rounded-[6px] md:h-[34px] md:w-[34px]",
        className
      )}
    >
      <IconComponent size={isFeature ? 22 : 17} strokeWidth={2} className="text-white" />
    </span>
  );
}
