"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/lib/validation/reset-password";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/label";

export function ForgotPasswordForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [developmentResetUrl, setDevelopmentResetUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema) });

  async function onSubmit(data: ForgotPasswordInput) {
    setError(null);
    setMessage(null);
    setDevelopmentResetUrl(null);
    try {
      const response = await fetch("/api/v1/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setError(json.error ?? "Unable to send reset instructions.");
        return;
      }
      setMessage(json.data.message);
      setDevelopmentResetUrl(json.data.developmentResetUrl ?? null);
    } catch {
      setError("Unable to send reset instructions. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      {error && <Alert variant="error">{error}</Alert>}
      {message && <Alert variant="success">{message}</Alert>}
      {developmentResetUrl && (
        <Alert variant="info" title="Development mode">
          <Link className="break-all underline" href={developmentResetUrl}>
            Open development reset link
          </Link>
        </Alert>
      )}
      <FormField label="Email address" htmlFor="forgot-email" error={errors.email?.message} required>
        <Input id="forgot-email" type="email" autoComplete="email" placeholder="you@example.com" error={!!errors.email} {...register("email")} />
      </FormField>
      <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">Send reset link</Button>
      <p className="text-center text-sm text-neutral-500">
        <Link href="/login" className="font-medium text-[#2563EB] hover:underline">Back to login</Link>
      </p>
    </form>
  );
}
