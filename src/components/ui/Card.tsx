import { type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  hoverable?: boolean;
}

export function Card({
  title,
  subtitle,
  actions,
  footer,
  hoverable = false,
  className,
  children,
  ...props
}: CardProps) {
  const hasHeader = title || subtitle || actions;

  return (
    <div
      className={cn(
        "card-base",
        hoverable && "hover:shadow-card-hover cursor-pointer",
        className
      )}
      {...props}
    >
      {hasHeader && (
        <div className="flex items-start justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex-1 min-w-0">
            {title && (
              <h3 className="text-base font-semibold text-slate-800 truncate">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="mt-1 text-sm text-slate-500 truncate">
                {subtitle}
              </p>
            )}
          </div>
          {actions && (
            <div className="ml-4 flex-shrink-0 flex items-center gap-2">
              {actions}
            </div>
          )}
        </div>
      )}
      <div className={cn(hasHeader ? "p-5" : "p-5")}>{children}</div>
      {footer && (
        <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/50 rounded-b-xl">
          {footer}
        </div>
      )}
    </div>
  );
}
