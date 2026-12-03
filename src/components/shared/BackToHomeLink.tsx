import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export function BackToHomeLink() {
  return (
    <Link
      href="/"
      className="mx-auto mb-3 flex w-full max-w-6xl cursor-pointer items-center gap-2 px-1 text-sm font-medium text-[#64748B] transition-colors hover:text-[#2563EB]"
    >
      <ArrowLeft className="h-4 w-4" />
      Back to Home
    </Link>
  );
}
