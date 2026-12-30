"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { TextField } from "@/components/data-entry/field";
import { Notice } from "@/components/feedback/notice";
import { Button, buttonVariants } from "@/components/ui/button";
import { startSession } from "@/features/users/mutations";
import { getErrorMessage } from "@/lib/api/types";
import { ROLE_HOME } from "@/lib/auth/role-guards";
import { DEMO_CODE, IS_DEMO } from "@/lib/constants/demo";

import { getPendingSignIn, verifyCode } from "../data/api";

const CODE_LENGTH = 6;

/** Only follows links inside the app, so `next` can't lead elsewhere. */
function isInternalPath(path: string | null): path is string {
  return path !== null && /^\/(?![/\\])/.test(path);
}

export function CodeForm() {
  const [code, setCode] = useState("");
  const [isIncomplete, setIsIncomplete] = useState(false);
  const router = useRouter();
  const next = useSearchParams().get("next");
  const queryClient = useQueryClient();
  const pending = useQuery({
    queryKey: ["mfa"],
    queryFn: ({ signal }) => getPendingSignIn(signal),
    staleTime: 0,
  });
  const verify = useMutation({
    mutationFn: verifyCode,
    onSuccess: (session) => {
      const role = session.roles[0];
      startSession(queryClient, session);
      router.replace(isInternalPath(next) ? next : role ? ROLE_HOME[role] : "/");
    },
  });

  if (pending.data?.email === null && !verify.isSuccess && !verify.isPending) {
    return (
      <Notice
        tone="warning"
        title="Your sign-in expired"
        action={<Link href="/sign-in" className={buttonVariants({ size: "sm" })}>Sign in again</Link>}
      >
        Enter your email and password to get a new verification step.
      </Notice>
    );
  }

  const submit = () => {
    setIsIncomplete(code.length !== CODE_LENGTH);
    if (code.length === CODE_LENGTH) verify.mutate(code);
  };

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      {IS_DEMO ? (
        <Notice>
          This demo has no authenticator app. Use the code <strong>{DEMO_CODE}</strong>.
        </Notice>
      ) : null}
      <TextField
        label="Verification code"
        isRequired
        hint={pending.data?.email ? `For ${pending.data.email}` : undefined}
        error={
          isIncomplete
            ? `Enter all ${CODE_LENGTH} digits`
            : verify.isError
              ? getErrorMessage(verify.error)
              : undefined
        }
        value={code}
        onChange={(event) => {
          setCode(event.target.value.replace(/\D/g, "").slice(0, CODE_LENGTH));
          setIsIncomplete(false);
          verify.reset();
        }}
        inputMode="numeric"
        autoComplete="one-time-code"
        className="text-center font-heading text-lg font-semibold tracking-[0.45em] tabular-nums md:text-lg"
      />
      <Button type="submit" size="lg" className="w-full" disabled={verify.isPending}>
        {verify.isPending ? "Checking…" : "Verify and continue"}
      </Button>
      <p className="text-center text-sm">
        <Link href="/sign-in" className="font-medium text-primary-ink underline underline-offset-4">
          Use a different account
        </Link>
      </p>
    </form>
  );
}
