import { Check } from "lucide-react";
import type { UseFormRegisterReturn } from "react-hook-form";

import { PasswordField } from "@/components/data-entry/field";
import { cn } from "@/lib/utils";
import { PASSWORD_RULES } from "@/lib/validations/user";

interface NewPasswordFieldsProps {
  label?: string;
  /** What has been typed so far, to tick off the rules. */
  password: string;
  passwordField: UseFormRegisterReturn;
  confirmField: UseFormRegisterReturn;
  errors: { password?: { message?: string }; confirm?: { message?: string } };
}

/** A new password, the rules it has to meet, and the same password again. */
export function NewPasswordFields({ label = "New password", password, passwordField, confirmField, errors }: NewPasswordFieldsProps) {
  return (
    <>
      <PasswordField label={label} isRequired autoComplete="new-password" error={errors.password?.message} {...passwordField} />
      <ul className="space-y-1.5 text-sm">
        {PASSWORD_RULES.map(({ label: rule, test }) => {
          const isMet = test(password);
          return (
            <li key={rule} className={cn("flex items-center gap-2 text-muted-foreground", isMet && "text-primary-ink")}>
              <Check aria-hidden className={cn("size-4", !isMet && "opacity-30")} />
              {rule}
              <span className="sr-only">{isMet ? "(done)" : "(not yet)"}</span>
            </li>
          );
        })}
      </ul>
      <PasswordField label="Confirm password" isRequired autoComplete="new-password" error={errors.confirm?.message} {...confirmField} />
    </>
  );
}
