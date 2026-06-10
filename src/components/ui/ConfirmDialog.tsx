import { AlertTriangle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { ReactNode } from "react";

export type ConfirmDialogVariant = "danger" | "default";

export interface ConfirmDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title?: ReactNode;
  content?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: ConfirmDialogVariant;
}

const variantConfig: Record<
  ConfirmDialogVariant,
  {
    icon: typeof AlertTriangle;
    iconBg: string;
    iconColor: string;
    confirmVariant: "primary" | "danger";
    defaultTitle: string;
    defaultConfirmText: string;
  }
> = {
  danger: {
    icon: AlertTriangle,
    iconBg: "bg-danger-50",
    iconColor: "text-danger-600",
    confirmVariant: "danger",
    defaultTitle: "确认操作",
    defaultConfirmText: "确认删除",
  },
  default: {
    icon: AlertCircle,
    iconBg: "bg-primary-50",
    iconColor: "text-primary-600",
    confirmVariant: "primary",
    defaultTitle: "确认操作",
    defaultConfirmText: "确认",
  },
};

export function ConfirmDialog({
  open,
  onConfirm,
  onCancel,
  title,
  content,
  confirmText,
  cancelText = "取消",
  variant = "default",
}: ConfirmDialogProps) {
  const config = variantConfig[variant];
  const IconComponent = config.icon;

  return (
    <Modal
      open={open}
      onClose={onCancel}
      width={440}
      maskClosable={false}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel}>
            {cancelText}
          </Button>
          <Button variant={config.confirmVariant} onClick={onConfirm}>
            {confirmText || config.defaultConfirmText}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-4">
        <div
          className={cn(
            "flex-shrink-0 flex items-center justify-center",
            "w-10 h-10 rounded-full",
            config.iconBg
          )}
        >
          <IconComponent
            className={cn("w-5 h-5", config.iconColor)}
          />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold text-slate-800">
            {title || config.defaultTitle}
          </h3>
          {content && (
            <div className="mt-2 text-sm text-slate-600 leading-relaxed">
              {content}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
