"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { changePasswordSchema, type ChangePasswordInput } from "@/lib/validation/change-password";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/label";

type PasswordField = "currentPassword" | "newPassword" | "confirmPassword";

export function ChangePasswordForm() {
  const router = useRouter();
  const [visible, setVisible] = useState<Record<PasswordField, boolean>>({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordInput>({ resolver: zodResolver(changePasswordSchema) });

  async function onSubmit(data: ChangePasswordInput) {
    setServerError(null);
    setSuccess(null);
    try {
      const response = await fetch("/api/v1/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        const validationError = json.errors
          ? Object.values(json.errors as Record<string, string[]>)[0]?.[0]
          : null;
        setServerError(validationError ?? json.error ?? "Unable to change password.");
        return;
      }
      reset();
      setSuccess("Your password has been changed successfully. Please log in again using your new password.");
      window.setTimeout(() => {
        router.replace("/login");
        router.refresh();
      }, 1200);
    } catch {
      setServerError("An unexpected error occurred. Please try again.");
    }
  }

  function passwordInput(field: PasswordField) {
    return {
      type: visible[field] ? "text" : "password",
      autoComplete: field === "currentPassword" ? "current-password" : "new-password",
      className: "pr-10",
      onToggle: () => setVisible((current) => ({ ...current, [field]: !current[field] })),
    };
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {serverError && <Alert variant="error">{serverError}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      {(["currentPassword", "newPassword", "confirmPassword"] as const).map((field) => {
        const labels = {
          currentPassword: ["Current password", "current-password"],
          newPassword: ["New password", "new-password"],
          confirmPassword: ["Confirm new password", "confirm-new-password"],
        } as const;
        const [label, id] = labels[field];
        const input = passwordInput(field);
        return (
          <FormField key={field} label={label} htmlFor={id} error={errors[field]?.message} required>
            <div className="relative">
              <Input id={id} type={input.type} autoComplete={input.autoComplete} error={!!errors[field]} className={input.className} {...register(field)} />
              <button type="button" onClick={input.onToggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#2563EB]" aria-label={visible[field] ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}>
                {visible[field] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </FormField>
        );
      })}
      <p className="text-xs text-[#64748B]">Use at least 8 characters for your new password.</p>
      <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">Update password</Button>
    </form>
  );
}
