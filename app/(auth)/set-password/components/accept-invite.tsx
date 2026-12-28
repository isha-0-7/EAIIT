"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";

import { PasswordField } from "@/components/data-entry/field";
import { Notice } from "@/components/feedback/notice";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getErrorMessage } from "@/lib/api/types";
import { ROLE_LABELS } from "@/lib/auth/role-guards";
import { cn } from "@/lib/utils";
import { setPasswordInput, type SetPasswordInput } from "@/lib/validations/user";

import { acceptInvite, getInvite } from "../data/api";

const RULES = [
  { label: "12 characters or more", test: (value: string) => value.length >= 12 },
  { label: "An uppercase and a lowercase letter", test: (value: string) => /[a-z]/.test(value) && /[A-Z]/.test(value) },
  { label: "A number", test: (value: string) => /\d/.test(value) },
];

export function AcceptInvite() {
  const router = useRouter();
  const token = useSearchParams().get("invite") ?? "";
  const invite = useQuery({
    queryKey: ["invite", token],
    queryFn: ({ signal }) => getInvite(token, signal),
    enabled: Boolean(token),
  });
  const accept = useMutation({
    mutationFn: acceptInvite,
    onSuccess: () => router.push("/mfa"),
  });
  const { register, handleSubmit, control, formState } = useForm<SetPasswordInput>({
    resolver: zodResolver(setPasswordInput),
    defaultValues: { password: "", confirm: "" },
  });
  const password = useWatch({ control, name: "password" });

  if (!token || invite.isError) {
    return (
      <Notice
        tone="warning"
        title="This invitation can't be used"
        action={<Link href="/sign-in" className={buttonVariants({ size: "sm" })}>Go to sign-in</Link>}
      >
        {token ? getErrorMessage(invite.error) : "Open the link in your invitation email."}
      </Notice>
    );
  }
  if (!invite.data) return <Skeleton className="h-72 rounded-xl" />;

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit((values) => accept.mutate({ token, password: values.password }))}
    >
      <Notice title={`Welcome, ${invite.data.name}`}>
        You&apos;re joining {invite.data.orgName} as {ROLE_LABELS[invite.data.role].toLowerCase()} with {invite.data.email}.
      </Notice>
      {accept.isError ? <Notice tone="critical">{getErrorMessage(accept.error)}</Notice> : null}
      <input type="hidden" autoComplete="username" value={invite.data.email} readOnly />
      <PasswordField
        label="New password"
        autoComplete="new-password"
        error={formState.errors.password?.message}
        {...register("password")}
      />
      <ul className="space-y-1.5 text-sm">
        {RULES.map(({ label, test }) => {
          const isMet = test(password);
          return (
            <li key={label} className={cn("flex items-center gap-2 text-muted-foreground", isMet && "text-primary-ink")}>
              <Check aria-hidden className={cn("size-4", !isMet && "opacity-30")} />
              {label}
              <span className="sr-only">{isMet ? "(done)" : "(not yet)"}</span>
            </li>
          );
        })}
      </ul>
      <PasswordField
        label="Confirm password"
        autoComplete="new-password"
        error={formState.errors.confirm?.message}
        {...register("confirm")}
      />
      <Button type="submit" size="lg" className="w-full" disabled={accept.isPending}>
        {accept.isPending ? "Saving…" : "Set password and continue"}
      </Button>
    </form>
  );
}
