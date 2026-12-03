"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { acceptInvitationSchema, type AcceptInvitationInput } from "@/lib/validation/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/label";
import { Alert } from "@/components/ui/alert";

interface InvitationFormProps {
  token: string;
}

interface InvitationDetails {
  email: string;
  role: "CLIENT" | "ANALYST";
  organizationName: string;
}

export function InvitationForm({ token }: InvitationFormProps) {
  const router = useRouter();
  const [invitation, setInvitation] = useState<InvitationDetails | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AcceptInvitationInput>({
    resolver: zodResolver(acceptInvitationSchema),
  });

  useEffect(() => {
    let active = true;

    async function loadInvitation() {
      try {
        const response = await fetch(`/api/v1/invitations/${encodeURIComponent(token)}`);
        const json = await response.json();
        if (!response.ok || !json.success) {
          if (active) setLoadError(json.error ?? "This invitation is not available.");
          return;
        }
        if (active) setInvitation(json.data);
      } catch {
        if (active) setLoadError("Unable to validate this invitation. Please try again.");
      }
    }

    void loadInvitation();
    return () => {
      active = false;
    };
  }, [token]);

  async function onSubmit(data: AcceptInvitationInput) {
    setServerError(null);
    try {
      const response = await fetch(`/api/v1/invitations/${encodeURIComponent(token)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setServerError(json.error ?? "Unable to accept this invitation.");
        return;
      }
      router.push(json.data.redirectTo);
      router.refresh();
    } catch {
      setServerError("An unexpected error occurred. Please try again.");
    }
  }

  if (loadError) return <Alert variant="error">{loadError}</Alert>;
  if (!invitation) return <p className="text-center text-sm text-neutral-500">Validating invitation…</p>;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      {serverError && <Alert variant="error">{serverError}</Alert>}
      <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-sm dark:border-neutral-700 dark:bg-neutral-900">
        <p><span className="font-medium">Email:</span> {invitation.email}</p>
        <p><span className="font-medium">Role:</span> {invitation.role}</p>
        <p><span className="font-medium">Organisation:</span> {invitation.organizationName}</p>
      </div>

      <FormField label="Full name" htmlFor="invite-name" error={errors.fullName?.message} required>
        <Input id="invite-name" autoComplete="name" error={!!errors.fullName} {...register("fullName")} />
      </FormField>
      <FormField label="Password" htmlFor="invite-password" error={errors.password?.message} required>
        <div className="relative">
          <Input id="invite-password" type={showPassword ? "text" : "password"} autoComplete="new-password" error={!!errors.password} className="pr-10" {...register("password")} />
          <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400" aria-label={showPassword ? "Hide password" : "Show password"}>
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </FormField>
      <FormField label="Confirm password" htmlFor="invite-confirm" error={errors.confirmPassword?.message} required>
        <div className="relative">
          <Input id="invite-confirm" type={showConfirm ? "text" : "password"} autoComplete="new-password" error={!!errors.confirmPassword} className="pr-10" {...register("confirmPassword")} />
          <button type="button" onClick={() => setShowConfirm((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400" aria-label={showConfirm ? "Hide password" : "Show password"}>
            {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </FormField>
      <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
        Accept invitation
      </Button>
    </form>
  );
}
