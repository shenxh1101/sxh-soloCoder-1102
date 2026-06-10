import { type ReactNode } from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EmptyProps {
  description?: ReactNode;
  icon?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function Empty({
  description = "暂无数据",
  icon,
  children,
  className,
}: EmptyProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-12 px-6",
        className
      )}
    >
      <div className="flex items-center justify-center w-16 h-16 mb-4 rounded-full bg-slate-100">
        {icon || <Inbox className="w-8 h-8 text-slate-400" />}
      </div>
      {description && (
        <p className="text-sm text-slate-500 text-center mb-4">{description}</p>
      )}
      {children && <div className="flex items-center gap-2 mt-2">{children}</div>}
    </div>
  );
}
