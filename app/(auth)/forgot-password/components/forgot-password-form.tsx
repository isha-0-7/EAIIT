"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";

import { TextField } from "@/components/data-entry/field";
import { Notice } from "@/components/feedback/notice";
import { Button, buttonVariants } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/types";
import { IS_DEMO } from "@/lib/constants/demo";
import { forgotPasswordInput, type ForgotPasswordInput } from "@/lib/validations/sign-up";

import { useRequestReset } from "../data/mutations";

export function ForgotPasswordForm() {
  const request = useRequestReset();
  const { register, handleSubmit, formState } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordInput),
    defaultValues: { email: "" },
  });

  return (
    <div className="space-y-5">
      {request.data ? (
        <Sent email={request.variables.email} demoLink={request.data.demoLink} onRetry={request.reset} />
      ) : (
        <form noValidate className="space-y-5" onSubmit={handleSubmit((values) => request.mutate(values))}>
          {request.isError ? <Notice tone="critical">{getErrorMessage(request.error)}</Notice> : null}
          <TextField label="Work email" isRequired type="email" autoComplete="username" error={formState.errors.email?.message} {...register("email")} />
          <Button type="submit" size="lg" className="w-full" disabled={request.isPending}>
            {request.isPending ? "Sending…" : "Send reset link"}
          </Button>
        </form>
      )}
      <p className="text-center text-sm">
        <Link href="/sign-in" className="font-medium text-primary-ink underline underline-offset-4">Back to sign-in</Link>
      </p>
    </div>
  );
}

interface SentProps {
  email: string;
  demoLink: string | null | undefined;
  onRetry: () => void;
}

/** Says the same for every address, so nobody can find out who has an account. */
function Sent({ email, demoLink, onRetry }: SentProps) {
  return (
    <>
      <div role="status">
        <Notice tone="success" title="Check your email">
          If {email} has an account, a link is on its way. It works once, for one hour.
        </Notice>
      </div>
      {IS_DEMO ? (
        <Notice
          title="This demo doesn't send email"
          action={demoLink ? <Link href={demoLink} className={buttonVariants({ size: "sm" })}>Open the reset link</Link> : undefined}
        >
          {demoLink ? "Use the link here instead." : "No active account uses this address, so there is no link."}
        </Notice>
      ) : null}
      <Button variant="outline" size="lg" className="w-full" onClick={onRetry}>Try another address</Button>
    </>
  );
}
