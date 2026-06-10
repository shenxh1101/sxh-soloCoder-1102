import { type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface SwitchProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
  disabled?: boolean;
}

export function Switch({
  checked,
  onChange,
  label,
  disabled = false,
  className,
  ...props
}: SwitchProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
      {...props}
    >
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer",
          "rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out",
          "focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2",
          checked ? "bg-primary-600" : "bg-slate-300",
          disabled && "cursor-not-allowed"
        )}
      >
        <span
          className={cn(
            "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0",
            "transition duration-200 ease-in-out",
            checked ? "translate-x-5" : "translate-x-0"
          )}
        />
      </button>
      {label && (
        <span
          className={cn(
            "text-sm text-slate-700 select-none",
            disabled && "cursor-not-allowed"
          )}
        >
          {label}
        </span>
      )}
    </div>
  );
}
