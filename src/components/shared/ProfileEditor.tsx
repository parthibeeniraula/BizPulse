"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ProfileEditor({
  name,
  email,
  role,
}: {
  name: string;
  email: string;
  role: string;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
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
      setEditing(false);
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Your profile could not be updated.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <section className="rounded-xl border border-[#D4DDE6] bg-[#F7F9FC] p-5">
        <h2 className="mb-5 font-semibold text-[#24364B]">Profile</h2>
        <ProfileField label="Full name" value={name} />
        <ProfileField label="Email address" value={email} />
        <ProfileField label="Role" value={role} />
        <button
          type="button"
          onClick={() => {
            setFullName(name);
            setEmailAddress(email);
            setError("");
            setEditing(true);
          }}
          className="mt-5 rounded-lg border border-[#A9B9C9] px-4 py-2 text-sm font-medium text-[#405B78] hover:bg-[#EDF1F5]"
        >
          Edit profile
        </button>
      </section>
      {editing && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#172B4D]/40 p-4">
          <form
            onSubmit={saveProfile}
            className="w-full max-w-lg rounded-2xl border border-[#D4DDE6] bg-[#F7F9FC] p-6 shadow-xl"
          >
            <h2 className="text-xl font-semibold text-[#24364B]">Edit profile</h2>
            <p className="mt-2 text-sm text-[#64748B]">Update the name and email on your account.</p>
            <label className="mt-5 block text-sm font-medium text-[#263445]">
              Full name
              <input
                required
                minLength={2}
                maxLength={100}
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                autoComplete="name"
                className="mt-2 h-11 w-full rounded-lg border border-[#D4DDE6] bg-white px-3 text-sm"
              />
            </label>
            <label className="mt-4 block text-sm font-medium text-[#263445]">
              Email address
              <input
                required
                type="email"
                maxLength={254}
                value={emailAddress}
                onChange={(event) => setEmailAddress(event.target.value)}
                autoComplete="email"
                className="mt-2 h-11 w-full rounded-lg border border-[#D4DDE6] bg-white px-3 text-sm"
              />
            </label>
            {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-lg border border-[#A9B9C9] px-4 py-2 text-sm text-[#405B78]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#405B78] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save profile"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-[#D4DDE6] py-3 first:pt-0 last:border-b-0">
      <p className="text-xs text-[#64748B]">{label}</p>
      <p className="mt-1 break-all text-sm font-medium text-[#263445]">{value}</p>
    </div>
  );
}
