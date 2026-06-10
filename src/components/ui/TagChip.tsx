import { type HTMLAttributes } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TagChipProps extends HTMLAttributes<HTMLSpanElement> {
  label: string;
  color?: string;
  onRemove?: () => void;
  removable?: boolean;
}

export function TagChip({
  label,
  color = "bg-primary-100 text-primary-700",
  onRemove,
  removable = true,
  className,
  ...props
}: TagChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium",
        color,
        className
      )}
      {...props}
    >
      <span className="truncate max-w-[160px]">{label}</span>
      {removable && onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className={cn(
            "ml-0.5 -mr-1 p-0.5 rounded-full",
            "transition-colors duration-150",
            "hover:bg-black/10 active:bg-black/15",
            "focus:outline-none focus:ring-1 focus:ring-current"
          )}
          aria-label={`删除标签 ${label}`}
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  );
}
