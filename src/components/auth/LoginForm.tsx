"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { loginSchema, type LoginInput } from "@/lib/validation/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/label";
import { Alert } from "@/components/ui/alert";
import { TransitionScreen } from "@/components/shared/TransitionScreen";

export function LoginForm() {
  const [redirecting, setRedirecting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(data: LoginInput) {
    setServerError(null);

    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        setServerError(json.error ?? "Login failed. Please try again.");
        return;
      }

      // Server already set the cookie; redirect based on server-determined destination
      setRedirecting(true);
      window.location.assign(json.data.redirectTo);
    } catch {
      setServerError("An unexpected error occurred. Please try again.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-5"
    >
      {redirecting && <TransitionScreen message="Signing you in…" />}

      {serverError && (
        <Alert variant="error">{serverError}</Alert>
      )}

      <FormField
        label="Email address"
        htmlFor="login-email"
        error={errors.email?.message}
        required
      >
        <Input
          id="login-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={!!errors.email}
          {...register("email")}
        />
      </FormField>

      <FormField
        label="Password"
        htmlFor="login-password"
        error={errors.password?.message}
        required
      >
        <div className="relative">
          <Input
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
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

      <div className="flex justify-end">
        <Link
          href="/forgot-password"
          className="cursor-pointer text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8]"
        >
          Forgot password?
        </Link>
      </div>

      <Button
        type="submit"
        size="lg"
        isLoading={isSubmitting || redirecting}
        className="w-full"
        id="login-submit"
      >
        Sign in
      </Button>

      <p className="text-center text-sm text-[#64748B]">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="cursor-pointer font-medium text-[#2563EB] hover:underline"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
