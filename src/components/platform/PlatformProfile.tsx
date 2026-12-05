"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronRight, Mail, ShieldCheck, SlidersHorizontal, UserRound, X } from "lucide-react";
import { usePlatformWorkspace } from "@/components/platform/PlatformShell";

export function PlatformProfile() {
  const { userName, email } = usePlatformWorkspace();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const initials = userName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const details = [
    { label: "Full name", value: userName, icon: UserRound },
    { label: "Email address", value: email, icon: Mail },
    { label: "Role", value: "Super Admin", icon: ShieldCheck },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <h1 className="sr-only">Profile</h1>

      <section className="overflow-hidden rounded-[2rem] bg-white shadow-sm">
        <div className="relative h-44 bg-gradient-to-br from-[#2E66D8] via-[#1F4AA3] to-[#142F6B]">
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1000 176" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 130 C90 118 130 76 220 88 S360 132 460 96 S600 36 700 62 S870 92 1000 28" fill="none" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            <path d="M0 150 C110 142 180 118 280 126 S430 150 540 128 S700 94 800 104 S920 96 1000 78" fill="none" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </svg>
          <svg className="absolute -bottom-px left-0 h-14 w-full" viewBox="0 0 1000 56" preserveAspectRatio="none" aria-hidden="true">
            <path className="fill-white [[data-theme=dark]_&]:fill-[#111827]" d="M0 56 V30 C180 -4 320 8 500 30 S820 56 1000 14 V56 Z" />
          </svg>
        </div>

        <div className="relative -mt-16 flex flex-col items-center gap-4 px-6 pb-8 text-center sm:flex-row sm:items-end sm:px-10 sm:text-left">
          <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full bg-white p-1.5 shadow-lg">
            <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-[#2E66D8] to-[#142F6B] text-3xl font-semibold text-white">
              {initials}
            </div>
          </div>
          <div className="min-w-0 flex-1 sm:pb-1">
            <p className="break-words text-2xl font-bold tracking-tight text-[#17233B]">{userName}</p>
            <p className="mt-1 break-all text-sm text-[#64748B]">{email}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSaved(false);
              setEditing(true);
            }}
            className="rounded-full bg-[#2459C9] px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-900/20 hover:bg-[#1B479F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2459C9] sm:mb-1"
          >
            Edit profile
          </button>
        </div>
      </section>

      {saved && (
        <p role="status" className="rounded-full bg-[#E4ECFA] px-5 py-3 text-sm text-[#17233B]">
          Profile saved.
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-semibold text-[#17233B]">Personal information</h2>
          <dl className="mt-5 space-y-3">
            {details.map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center gap-4 rounded-2xl bg-[#F1F5FC] p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#2459C9] shadow-sm">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <dt className="text-xs text-[#64748B]">{label}</dt>
                  <dd className="mt-0.5 break-all text-sm font-semibold text-[#17233B]">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </section>

        <div className="flex flex-col gap-6">
          <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-lg font-semibold text-[#17233B]">Your access</h2>
            <p className="mt-2 text-sm leading-6 text-[#64748B]">
              As Super Admin, you oversee the whole BizPulse platform.
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {["Clients", "Users", "Invitations", "Datasets", "Analyses", "Reports"].map((area) => (
                <li key={area} className="rounded-full bg-[#E4ECFA] px-3.5 py-1.5 text-xs font-medium text-[#1B479F]">
                  {area}
                </li>
              ))}
            </ul>
          </section>

          <Link
            href="/platform/settings"
            className="flex items-center gap-4 rounded-3xl bg-white p-6 shadow-sm hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2459C9]"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E4ECFA] text-[#2459C9]">
              <SlidersHorizontal className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-[#17233B]">Settings</span>
              <span className="mt-0.5 block text-xs text-[#64748B]">Password, security and preferences</span>
            </span>
            <ChevronRight className="h-5 w-5 text-[#64748B]" />
          </Link>
        </div>
      </div>

      {editing && (
        <EditProfileDialog
          name={userName}
          email={email}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            setSaved(true);
          }}
        />
      )}
    </div>
  );
}

function EditProfileDialog({
  name,
  email,
  onClose,
  onSaved,
}: {
  name: string;
  email: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState(name);
  const [emailAddress, setEmailAddress] = useState(email);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/v1/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: fullName, email: emailAddress }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        setError(result.error ?? "Your profile could not be updated.");
        return;
      }
      router.refresh();
      onSaved();
    } catch {
      setError("Your profile could not be updated. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  const input =
    "mt-2 h-12 w-full rounded-2xl border border-[#E4EAF5] bg-[#F1F5FC] px-4 text-sm outline-none focus:border-[#2459C9] focus:ring-4 focus:ring-[#2459C9]/15";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#142F6B]/55 p-4 backdrop-blur-sm">
      <form
        onSubmit={saveProfile}
        onKeyDown={(event) => event.key === "Escape" && !saving && onClose()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-profile-title"
        className="w-full max-w-md rounded-[2rem] bg-white p-7 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="edit-profile-title" className="text-xl font-bold text-[#17233B]">Edit profile</h2>
            <p className="mt-1 text-sm text-[#64748B]">Change the name and email on your account.</p>
          </div>
          <button type="button" onClick={onClose} disabled={saving} aria-label="Close" className="rounded-full p-2 text-[#64748B] hover:bg-[#E4ECFA]">
            <X className="h-5 w-5" />
          </button>
        </div>
        <label className="mt-6 block text-sm font-medium text-[#17233B]">
          Full name
          <input autoFocus required minLength={2} maxLength={100} value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" className={input} />
        </label>
        <label className="mt-4 block text-sm font-medium text-[#17233B]">
          Email address
          <input required type="email" maxLength={254} value={emailAddress} onChange={(event) => setEmailAddress(event.target.value)} autoComplete="email" className={input} />
        </label>
        {error && <p role="alert" className="mt-4 text-sm text-red-500">{error}</p>}
        <div className="mt-7 flex justify-end gap-3">
          <button type="button" onClick={onClose} disabled={saving} className="rounded-full bg-[#E4ECFA] px-5 py-2.5 text-sm font-semibold text-[#17233B] disabled:opacity-50">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="rounded-full bg-[#2459C9] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1B479F] disabled:opacity-50">
            {saving ? "Saving…" : "Save profile"}
          </button>
        </div>
      </form>
    </div>
  );
}
