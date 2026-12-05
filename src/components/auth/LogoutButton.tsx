"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TransitionScreen } from "@/components/shared/TransitionScreen";

export function LogoutButton({ label = "Log out" }: { label?: string } = {}) {
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!confirming || pending) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setConfirming(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [confirming, pending]);

  async function logout() {
    setPending(true);
    setError("");
    try {
      const [response] = await Promise.all([
        fetch("/api/v1/auth/logout", { method: "POST" }),
        // Keep the goodbye screen visible long enough to read.
        new Promise((resolve) => window.setTimeout(resolve, 900)),
      ]);
      if (!response.ok) throw new Error("Logout failed");
      window.location.replace("/login");
    } catch {
      setError("Could not log out. Please try again.");
      setPending(false);
    }
  }

  return (
    <>
      <Button type="button" variant="outline" onClick={() => { setError(""); setConfirming(true); }}>
        {label}
      </Button>
      {pending && <TransitionScreen message="Logging you out…" />}
      {confirming && !pending && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0B1E4A]/50 p-4 backdrop-blur-sm">
          <div role="alertdialog" aria-modal="true" aria-labelledby="logout-title" aria-describedby="logout-text" className="w-full max-w-sm rounded-3xl bg-white p-7 text-center text-[#17233B] shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E4ECFA] text-[#2459C9]">
              <LogOut className="h-6 w-6" />
            </div>
            <h2 id="logout-title" className="mt-4 text-xl font-semibold">Log out of BizPulse?</h2>
            <p id="logout-text" className="mt-2 text-sm text-[#64748B]">You will need to sign in again to continue.</p>
            {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button type="button" autoFocus disabled={pending} onClick={() => setConfirming(false)} className="h-11 cursor-pointer rounded-full bg-[#F1F5FC] text-sm font-semibold text-[#17233B] hover:bg-[#E4ECFA] disabled:opacity-50">
                No
              </button>
              <button type="button" disabled={pending} onClick={() => void logout()} className="h-11 cursor-pointer rounded-full bg-[#2459C9] text-sm font-semibold text-white hover:bg-[#1B479F] disabled:opacity-50">
                Yes, log out
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
