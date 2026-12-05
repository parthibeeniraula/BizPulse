"use client";

import { createPortal } from "react-dom";
import { Logo } from "@/components/shared/Logo";

/** Full-screen fade shown while moving between signed-out and signed-in pages. */
export function TransitionScreen({ message }: { message: string }) {
  return createPortal(
    <div role="status" className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-6 bg-white [animation:bp-fade_.35s_ease-out_both]">
      <style>{"@keyframes bp-fade{from{opacity:0}to{opacity:1}}"}</style>
      <Logo size="md" />
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#DCE7FF] border-t-[#2459C9]" />
      <p className="text-sm font-medium text-[#17233B]">{message}</p>
    </div>,
    document.body
  );
}
