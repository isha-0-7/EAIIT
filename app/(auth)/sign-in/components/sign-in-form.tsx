"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";

import { PasswordField, TextField } from "@/components/data-entry/field";
import { Notice } from "@/components/feedback/notice";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/types";
import { signInInput, type SignInInput } from "@/lib/validations/user";

import { signIn } from "../data/api";
import { DemoAccounts } from "./demo-accounts";

export function SignInForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const mutation = useMutation({
    mutationFn: signIn,
    onSuccess: () => router.push(next ? `/mfa?next=${encodeURIComponent(next)}` : "/mfa"),
  });
  const { register, handleSubmit, reset, formState } = useForm<SignInInput>({
    resolver: zodResolver(signInInput),
    defaultValues: { email: "", password: "" },
  });

  return (
    <>
      <form noValidate className="space-y-5" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
        {mutation.isError ? <Notice tone="critical">{getErrorMessage(mutation.error)}</Notice> : null}
        <TextField
          label="Work email"
          isRequired
          type="email"
          autoComplete="username"
          error={formState.errors.email?.message}
          {...register("email")}
        />
        <div className="space-y-2">
          <PasswordField
            label="Password"
            isRequired
            autoComplete="current-password"
            error={formState.errors.password?.message}
            {...register("password")}
          />
          <p className="text-right text-sm">
            <Link href="/forgot-password" className="font-medium text-primary-ink underline underline-offset-4">
              Forgot your password?
            </Link>
          </p>
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={mutation.isPending}>
          {mutation.isPending ? "Signing in…" : "Sign in"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          New to EAIIT?{" "}
          <Link href="/sign-up" className="font-medium text-primary-ink underline underline-offset-4">
            Create an account
          </Link>
        </p>
      </form>
      <DemoAccounts
        onPick={(account) => {
          mutation.reset();
          reset(account);
        }}
      />
    </>
  );
}
