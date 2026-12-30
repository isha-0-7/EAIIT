"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { TextField } from "@/components/data-entry/field";
import { Panel } from "@/components/design-system/panel";
import { Notice } from "@/components/feedback/notice";
import { FormPanelSkeleton } from "@/components/feedback/page-skeletons";
import { QueryView } from "@/components/feedback/query-view";
import { Button } from "@/components/ui/button";
import { SettingsTabs } from "@/features/users/components/settings-tabs";
import { getErrorMessage } from "@/lib/api/types";
import { AI_LIMITS } from "@/lib/constants/limits";
import { platformSettingsSchema, type PlatformSettings } from "@/lib/validations/organization";

import { usePlatformSettings, useSavePlatformSettings } from "../data/queries";

export function PlatformSettingsView() {
  const query = usePlatformSettings();

  return (
    <SettingsTabs
      description="Your details, defaults for organizations and themes."
      limits={
        <QueryView query={query} skeleton={<FormPanelSkeleton />}>
          {(settings) => (
            <Panel title="AI limits" description="New organizations start with these limits. You can change them for each customer. The alert threshold applies to every organization that hasn't set its own.">
              <LimitsForm settings={settings} />
            </Panel>
          )}
        </QueryView>
      }
    />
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
        <TextField label="Monthly AI cost limit (USD)" isRequired type="number" min={0} max={AI_LIMITS.cost} step={0.01} error={errors.defaultCostCap?.message} {...register("defaultCostCap", { valueAsNumber: true })} />
        <TextField label="Monthly AI token limit" isRequired type="number" min={0} max={AI_LIMITS.tokens} step={1000} error={errors.defaultTokenCap?.message} {...register("defaultTokenCap", { valueAsNumber: true })} />
        <TextField label="Alert at (% of limit)" isRequired type="number" min={50} max={95} error={errors.warnAtPercent?.message} {...register("warnAtPercent", { valueAsNumber: true })} />
      </div>
      <Button type="submit" disabled={!isDirty || save.isPending}>
        {save.isPending ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
