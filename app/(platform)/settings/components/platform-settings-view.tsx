"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { TextField } from "@/components/data-entry/field";
import { Panel } from "@/components/design-system/panel";
import { Notice } from "@/components/feedback/notice";
import { FormPanelSkeleton } from "@/components/feedback/page-skeletons";
import { QueryView } from "@/components/feedback/query-view";
import { PageHeader } from "@/components/layouts/page-header";
import { Button } from "@/components/ui/button";
import { EmailLogTable } from "@/features/notifications/components/email-log-table";
import { getErrorMessage } from "@/lib/api/types";
import { platformSettingsSchema, type PlatformSettings } from "@/lib/validations/organization";

import { usePlatformSettings, useSavePlatformSettings } from "../data/queries";

export function PlatformSettingsView() {
  const query = usePlatformSettings();

  return (
    <>
      <PageHeader title="Settings" description="Defaults for new organizations, and the invitation log." />
      <QueryView query={query} skeleton={<FormPanelSkeleton />}>
        {(settings) => (
          <Panel title="AI limits" description="New organizations start with these limits. You can change them for each customer.">
            <LimitsForm settings={settings} />
          </Panel>
        )}
      </QueryView>
      <EmailLogTable />
    </>
  );
}

function LimitsForm({ settings }: { settings: PlatformSettings }) {
  const save = useSavePlatformSettings();
  const { register, handleSubmit, reset, formState } = useForm<PlatformSettings>({
    resolver: zodResolver(platformSettingsSchema),
    defaultValues: settings,
  });
  const { errors, isDirty } = formState;

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit((values) =>
        save.mutate(values, {
          onSuccess: (saved) => {
            reset(saved);
            toast.success("Settings saved");
          },
        }),
      )}
    >
      {save.isError ? <Notice tone="critical">{getErrorMessage(save.error)}</Notice> : null}
      <div className="grid gap-5 md:grid-cols-3">
        <TextField label="Monthly cost limit (USD)" type="number" min={0} error={errors.defaultCostCap && "Enter 0 or more"} {...register("defaultCostCap", { valueAsNumber: true })} />
        <TextField label="Monthly token limit" type="number" min={0} step={1000} error={errors.defaultTokenCap && "Enter a whole number, 0 or more"} {...register("defaultTokenCap", { valueAsNumber: true })} />
        <TextField label="Warn at (% of limit)" type="number" min={50} max={95} error={errors.warnAtPercent && "Enter a number from 50 to 95"} {...register("warnAtPercent", { valueAsNumber: true })} />
      </div>
      <Button type="submit" disabled={!isDirty || save.isPending}>
        {save.isPending ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
