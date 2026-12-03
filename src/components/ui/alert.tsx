import { cn } from "@/lib/utils";

type AlertVariant = "info" | "success" | "warning" | "error";

const variantStyles: Record<AlertVariant, string> = {
  info: "bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8]",
  success: "bg-[#F0FDF4] border-[#BBF7D0] text-[#15803D]",
  warning: "bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]",
  error: "bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]",
};

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function Alert({ variant = "info", title, children, className }: AlertProps) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-lg border px-4 py-3 text-sm",
        variantStyles[variant],
        className
      )}
    >
      {title && <p className="font-semibold mb-0.5">{title}</p>}
      <div>{children}</div>
    </div>
  );
}
