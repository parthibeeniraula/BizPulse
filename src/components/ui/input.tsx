import { cn } from "@/lib/utils";
import { forwardRef } from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, type, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        className={cn(
          "flex h-11 w-full cursor-text rounded-lg border bg-[#EDF1F7] px-3 py-2 text-sm text-[#172033] placeholder:text-[#64748B] transition-colors",
          "focus:outline-none focus:ring-2 focus:ring-offset-1",
          "disabled:cursor-not-allowed disabled:opacity-50",
          error
            ? "border-[#DC2626] focus:ring-[#DC2626]"
            : "border-[#E2E8F0] focus:border-[#2563EB] focus:ring-[#2563EB]",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";
