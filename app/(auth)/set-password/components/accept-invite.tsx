"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";

import { Notice } from "@/components/feedback/notice";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { NewPasswordFields } from "@/features/users/components/new-password-fields";
import { getErrorMessage } from "@/lib/api/types";
import { ROLE_LABELS } from "@/lib/auth/role-guards";
import { setPasswordInput, type SetPasswordInput } from "@/lib/validations/user";

import { acceptInvite, getInvite } from "../data/api";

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
      <NewPasswordFields password={password} passwordField={register("password")} confirmField={register("confirm")} errors={formState.errors} />
      <Button type="submit" size="lg" className="w-full" disabled={accept.isPending}>
        {accept.isPending ? "Saving…" : "Set password and continue"}
      </Button>
    </form>
  );
}
