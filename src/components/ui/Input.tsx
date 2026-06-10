import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> {
  label?: ReactNode;
  error?: ReactNode;
  prefix?: ReactNode;
  suffix?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      prefix,
      suffix,
      className,
      disabled,
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || props.name;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="label-base"
          >
            {label}
          </label>
        )}
        <div
          className={cn(
            "relative rounded-lg",
            "focus-within:ring-2 focus-within:ring-primary-500 focus-within:ring-offset-0"
          )}
        >
          {prefix && (
            <div className="absolute left-0 top-0 bottom-0 pl-3 flex items-center pointer-events-none text-slate-400">
              {prefix}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            className={cn(
              "input-base",
              prefix && "pl-10",
              suffix && "pr-10",
              error &&
                "border-danger-400 focus:ring-danger-400 focus:border-danger-400",
              disabled && "bg-slate-50 cursor-not-allowed opacity-60",
              className
            )}
            {...props}
          />
          {suffix && (
            <div className="absolute right-0 top-0 bottom-0 pr-3 flex items-center pointer-events-none text-slate-400">
              {suffix}
            </div>
          )}
        </div>
        {error && (
          <p className="mt-1.5 text-xs text-danger-600">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
