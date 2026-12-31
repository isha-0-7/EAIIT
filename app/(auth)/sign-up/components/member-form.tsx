"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { Controller, useForm, useWatch } from "react-hook-form";

import { SelectField, TextField } from "@/components/data-entry/field";
import { Notice } from "@/components/feedback/notice";
import { Button, buttonVariants } from "@/components/ui/button";
import { NewPasswordFields } from "@/features/users/components/new-password-fields";
import { getErrorMessage } from "@/lib/api/types";
import { ROLE_LABELS, ROLES } from "@/lib/auth/role-guards";
import { DEMO_JOIN_CODE, IS_DEMO } from "@/lib/constants/demo";
import { TEXT_LIMITS } from "@/lib/constants/limits";
import { signUpMemberForm, type SignUpMemberForm } from "@/lib/validations/sign-up";

import { useSignUpMember } from "../data/mutations";

const ROLE_OPTIONS = ROLES.filter((role) => role !== "platform_admin").map((role) => ({ value: role, label: ROLE_LABELS[role] }));

export function MemberForm() {
  const signUp = useSignUpMember();
  const { register, control, handleSubmit, formState } = useForm<SignUpMemberForm>({
    resolver: zodResolver(signUpMemberForm),
    defaultValues: { joinCode: "", name: "", email: "", role: "learner", password: "", confirm: "" },
  });
  const { errors } = formState;
  const password = useWatch({ control, name: "password" });

  if (signUp.data) {
    return (
      <div role="status">
        <Notice
          tone="success"
          title="Your request is sent"
          action={<Link href="/sign-in" className={buttonVariants({ size: "sm" })}>Go to sign-in</Link>}
        >
          An administrator at {signUp.data.orgName} has to approve it. After that, sign in with your email and password.
        </Notice>
      </div>
    );
  }

  return (
    <form noValidate className="space-y-5" onSubmit={handleSubmit(({ confirm: _confirm, ...input }) => signUp.mutate(input))}>
      <p className="text-muted-foreground">Your administrator approves your request before you can sign in.</p>
      {IS_DEMO ? (
        <Notice>
          In this demo, the code <strong>{DEMO_JOIN_CODE}</strong> joins Sahyadri Finance.
        </Notice>
      ) : null}
      <TextField label="Join code" isRequired hint="Ask your administrator for it" maxLength={20} autoComplete="off" error={errors.joinCode?.message} {...register("joinCode")} />
      <Controller
        control={control}
        name="role"
        render={({ field }) => (
          <SelectField label="Role" isRequired options={ROLE_OPTIONS} value={field.value} onChange={field.onChange} error={errors.role?.message} />
        )}
      />
      <TextField label="Full name" isRequired maxLength={TEXT_LIMITS.name} autoComplete="name" error={errors.name?.message} {...register("name")} />
      <TextField label="Work email" isRequired type="email" autoComplete="username" error={errors.email?.message} {...register("email")} />
      <NewPasswordFields label="Password" password={password} passwordField={register("password")} confirmField={register("confirm")} errors={errors} />
      {signUp.isError ? <Notice tone="critical">{getErrorMessage(signUp.error)}</Notice> : null}
      <Button type="submit" size="lg" className="w-full" disabled={signUp.isPending}>
        {signUp.isPending ? "Sending…" : "Ask to join"}
      </Button>
    </form>
  );
}
