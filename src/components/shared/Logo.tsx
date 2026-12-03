import { cn } from "@/lib/utils";
import Link from "next/link";

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: { icon: "h-6 w-6", text: "text-lg" },
  md: { icon: "h-8 w-8", text: "text-xl" },
  lg: { icon: "h-10 w-10", text: "text-2xl" },
};

export function Logo({ className, showText = true, size = "md" }: LogoProps) {
  const s = sizeClasses[size];

  return (
    <Link
      href="/"
      className={cn("group flex cursor-pointer items-center gap-2.5", className)}
    >
      {/* Icon */}
      <div
        className={cn(
          "flex items-center justify-center rounded-lg bg-[#172B4D] text-white shadow-sm",
          s.icon
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <path d="M3 3v18h18" />
          <path d="m19 9-5 5-4-4-3 3" />
        </svg>
      </div>
      {showText && (
        <span
          className={cn(
            "font-semibold tracking-tight text-[#172B4D]",
            s.text
          )}
        >
          Biz<span className="text-[#2563EB]">Pulse</span>
        </span>
      )}
    </Link>
  );
}
