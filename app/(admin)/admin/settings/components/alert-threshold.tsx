"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { RotateCcw } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { TextField } from "@/components/data-entry/field";
import { Panel } from "@/components/design-system/panel";
import { Notice } from "@/components/feedback/notice";
import { Button } from "@/components/ui/button";
import { useSetAlertPercent } from "@/features/organizations/queries";
import { getErrorMessage } from "@/lib/api/types";
import { alertInput, type AlertInput, type OrganizationDetail } from "@/lib/validations/organization";

/** The platform's threshold applies until an admin saves another one. */
export function AlertThreshold({ organization }: { organization: OrganizationDetail }) {
  const { alertPercent, usage } = organization;
  const isDefault = alertPercent === null;
  const save = useSetAlertPercent();
  const { register, handleSubmit, formState } = useForm<AlertInput>({
    resolver: zodResolver(alertInput),
    defaultValues: { alertPercent: usage.warnAtPercent },
  });

  return (
    <Panel title="Alert threshold" description="You get an alert on your overview when AI usage reaches this share of the monthly limit.">
      <form
        noValidate
        className="space-y-5"
        onSubmit={handleSubmit((values) => save.mutate(values.alertPercent, { onSuccess: () => toast.success("Alert threshold saved") }))}
      >
        {save.isError ? <Notice tone="critical">{getErrorMessage(save.error)}</Notice> : null}
        <TextField
          label="Alert at (% of limit)"
          isRequired
          type="number"
          min={50}
          max={95}
          hint={isDefault ? "This is the platform's default" : "Set by your organization"}
          error={formState.errors.alertPercent?.message}
          {...register("alertPercent", { valueAsNumber: true })}
        />
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={!formState.isDirty || save.isPending}>{save.isPending ? "Saving…" : "Save"}</Button>
          {isDefault ? null : (
            <Button type="button" variant="outline" disabled={save.isPending} onClick={() => save.mutate(null, { onSuccess: () => toast.success("Back to the platform's default") })}>
              <RotateCcw /> Use the default
            </Button>
          )}
        </div>
      </form>
    </Panel>
  );
}
