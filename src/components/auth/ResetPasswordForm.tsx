"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { resetPasswordSchema, type ResetPasswordInput } from "@/lib/validation/reset-password";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/label";

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [visible, setVisible] = useState({ newPassword: false, confirmPassword: false });
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token },
  });

  async function onSubmit(data: ResetPasswordInput) {
    setServerError(null);
    setSuccess(null);
    try {
      const response = await fetch("/api/v1/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        const validationError = json.errors
          ? Object.values(json.errors as Record<string, string[]>)[0]?.[0]
          : null;
        setServerError(validationError ?? json.error ?? "Unable to reset password.");
        return;
      }
      setSuccess(json.data.message);
      window.setTimeout(() => {
        router.replace("/login");
        router.refresh();
      }, 1200);
    } catch {
      setServerError("Unable to reset password. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      {serverError && <Alert variant="error">{serverError}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      <input type="hidden" {...register("token")} />
      {(["newPassword", "confirmPassword"] as const).map((field) => {
        const label = field === "newPassword" ? "New password" : "Confirm new password";
        const id = field === "newPassword" ? "reset-password" : "reset-confirm";
        return (
          <FormField key={field} label={label} htmlFor={id} error={errors[field]?.message} required>
            <div className="relative">
              <Input id={id} type={visible[field] ? "text" : "password"} autoComplete="new-password" error={!!errors[field]} className="pr-10" {...register(field)} />
              <button type="button" onClick={() => setVisible((current) => ({ ...current, [field]: !current[field] }))} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#2563EB]" aria-label={visible[field] ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}>
                {visible[field] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </FormField>
        );
      })}
      <p className="text-xs text-[#64748B]">Use at least 8 characters for your new password.</p>
      <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">Reset password</Button>
    </form>
  );
}
