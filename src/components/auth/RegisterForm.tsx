"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { registerSchema, type RegisterInput } from "@/lib/validation/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/label";
import { Alert } from "@/components/ui/alert";

export function RegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  async function onSubmit(data: RegisterInput) {
    setServerError(null);

    try {
      const res = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        const firstError =
          json.error ??
          (json.errors
            ? Object.values(json.errors as Record<string, string[]>)[0]?.[0]
            : null) ??
          "Registration failed. Please try again.";
        setServerError(firstError);
        return;
      }

      router.push(json.data.redirectTo);
      router.refresh();
    } catch {
      setServerError("An unexpected error occurred. Please try again.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-4"
    >
      {serverError && <Alert variant="error">{serverError}</Alert>}

      <FormField
        label="Full name"
        htmlFor="reg-name"
        error={errors.fullName?.message}
        required
      >
        <Input
          id="reg-name"
          type="text"
          autoComplete="name"
          placeholder="Jane Smith"
          error={!!errors.fullName}
          {...register("fullName")}
        />
      </FormField>

      <FormField
        label="Business / organisation name"
        htmlFor="reg-org"
        error={errors.organizationName?.message}
        required
      >
        <Input
          id="reg-org"
          type="text"
          placeholder="Acme Corp"
          error={!!errors.organizationName}
          {...register("organizationName")}
        />
      </FormField>

      <FormField
        label="Email address"
        htmlFor="reg-email"
        error={errors.email?.message}
        required
      >
        <Input
          id="reg-email"
          type="email"
          autoComplete="email"
          placeholder="jane@acmecorp.com"
          error={!!errors.email}
          {...register("email")}
        />
      </FormField>

      <FormField
        label="Password"
        htmlFor="reg-password"
        error={errors.password?.message}
        required
      >
        <div className="relative">
          <Input
            id="reg-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            error={!!errors.password}
            className="pr-10"
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#2563EB]"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </FormField>

      <FormField
        label="Confirm password"
        htmlFor="reg-confirm"
        error={errors.confirmPassword?.message}
        required
      >
        <div className="relative">
          <Input
            id="reg-confirm"
            type={showConfirm ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Repeat your password"
            error={!!errors.confirmPassword}
            className="pr-10"
            {...register("confirmPassword")}
          />
          <button
            type="button"
            onClick={() => setShowConfirm((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#2563EB]"
            aria-label={showConfirm ? "Hide password" : "Show password"}
          >
            {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </FormField>

      {/* Terms */}
      <div className="flex items-start gap-2.5">
        <input
          id="reg-terms"
          type="checkbox"
          className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] accent-[#2563EB]"
          {...register("acceptTerms")}
        />
        <label htmlFor="reg-terms" className="text-sm text-[#64748B]">
          I agree to the{" "}
          <button
            type="button"
            className="cursor-pointer font-medium text-[#172B4D] hover:text-[#2563EB] hover:underline"
            onClick={() => alert("Terms and conditions will be published soon.")}
          >
            Terms &amp; Conditions
          </button>
        </label>
      </div>
      {errors.acceptTerms && (
        <p className="text-xs text-[#DC2626]">{errors.acceptTerms.message}</p>
      )}

      <Button
        type="submit"
        size="lg"
        isLoading={isSubmitting}
        className="w-full mt-1"
        id="register-submit"
      >
        Create account
      </Button>

      <p className="text-center text-sm text-[#64748B]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="cursor-pointer font-medium text-[#2563EB] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
