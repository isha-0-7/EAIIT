"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";

import { Notice } from "@/components/feedback/notice";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { NewPasswordFields } from "@/features/users/components/new-password-fields";
import { getErrorMessage } from "@/lib/api/types";
import { setPasswordInput, type SetPasswordInput } from "@/lib/validations/user";

import { useResetPassword } from "../data/mutations";
import { useReset } from "../data/queries";

export function ResetPasswordForm() {
  const token = useSearchParams().get("token") ?? "";
  const reset = useReset(token);
  const save = useResetPassword();
  const { register, handleSubmit, control, formState } = useForm<SetPasswordInput>({
    resolver: zodResolver(setPasswordInput),
    defaultValues: { password: "", confirm: "" },
  });
  const password = useWatch({ control, name: "password" });

  if (save.isSuccess) {
    return (
      <div role="status">
        <Notice
          tone="success"
          title="Your password is changed"
          action={<Link href="/sign-in" className={buttonVariants({ size: "sm" })}>Go to sign-in</Link>}
        >
          Sign in with your new password.
        </Notice>
      </div>
    );
  }
  if (!token || reset.isError) {
    return (
      <Notice
        tone="warning"
        title="This link can't be used"
        action={<Link href="/forgot-password" className={buttonVariants({ size: "sm" })}>Get a new link</Link>}
      >
        {token ? getErrorMessage(reset.error) : "Open the link in the email we sent you."}
      </Notice>
    );
  }
  if (!reset.data) return <Skeleton className="h-72 rounded-xl" />;

  return (
    <form noValidate className="space-y-5" onSubmit={handleSubmit((values) => save.mutate({ token, password: values.password }))}>
      <p className="text-sm text-muted-foreground">For {reset.data.email}</p>
      {save.isError ? <Notice tone="critical">{getErrorMessage(save.error)}</Notice> : null}
      <input type="hidden" autoComplete="username" value={reset.data.email} readOnly />
      <NewPasswordFields password={password} passwordField={register("password")} confirmField={register("confirm")} errors={formState.errors} />
      <Button type="submit" size="lg" className="w-full" disabled={save.isPending}>
        {save.isPending ? "Saving…" : "Save new password"}
      </Button>
    </form>
  );
}
