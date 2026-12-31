"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";

import { SelectField, TextField } from "@/components/data-entry/field";
import { Notice } from "@/components/feedback/notice";
import { Button } from "@/components/ui/button";
import { NewPasswordFields } from "@/features/users/components/new-password-fields";
import { getErrorMessage } from "@/lib/api/types";
import { TEXT_LIMITS } from "@/lib/constants/limits";
import { INDUSTRIES } from "@/lib/constants/options";
import { signUpOrganizationForm, type SignUpOrganizationForm } from "@/lib/validations/sign-up";

import { useSignUpOrganization } from "../data/mutations";

const INDUSTRY_OPTIONS = INDUSTRIES.map((value) => ({ value, label: value }));

export function OrganizationForm() {
  const router = useRouter();
  const signUp = useSignUpOrganization();
  const { register, control, handleSubmit, formState } = useForm<SignUpOrganizationForm>({
    resolver: zodResolver(signUpOrganizationForm),
    defaultValues: { name: "", email: "", organization: "", industry: "", password: "", confirm: "" },
  });
  const { errors } = formState;
  const password = useWatch({ control, name: "password" });
  const submit = handleSubmit(({ confirm: _confirm, ...input }) => signUp.mutate(input, { onSuccess: () => router.push("/mfa") }));

  return (
    <form noValidate className="space-y-5" onSubmit={submit}>
      <p className="text-muted-foreground">You become the first administrator, and can invite everyone else.</p>
      <TextField label="Organization name" isRequired maxLength={TEXT_LIMITS.organization} autoComplete="organization" error={errors.organization?.message} {...register("organization")} />
      <Controller
        control={control}
        name="industry"
        render={({ field }) => (
          <SelectField label="Industry" isRequired options={INDUSTRY_OPTIONS} value={field.value} onChange={field.onChange} error={errors.industry?.message} />
        )}
      />
      <TextField label="Full name" isRequired maxLength={TEXT_LIMITS.name} autoComplete="name" error={errors.name?.message} {...register("name")} />
      <TextField label="Work email" isRequired type="email" autoComplete="username" error={errors.email?.message} {...register("email")} />
      <NewPasswordFields label="Password" password={password} passwordField={register("password")} confirmField={register("confirm")} errors={errors} />
      {signUp.isError ? <Notice tone="critical">{getErrorMessage(signUp.error)}</Notice> : null}
      <Button type="submit" size="lg" className="w-full" disabled={signUp.isPending}>
        {signUp.isPending ? "Creating…" : "Create organization"}
      </Button>
    </form>
  );
}
