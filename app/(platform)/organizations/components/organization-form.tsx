"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { SelectField, TextField } from "@/components/data-entry/field";
import { Notice } from "@/components/feedback/notice";
import { Drawer, DrawerBody, DrawerCancel, DrawerFooter, DrawerForm, DrawerHeader } from "@/components/layouts/drawer";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getErrorMessage } from "@/lib/api/types";
import { INDUSTRIES } from "@/lib/constants/options";
import {
  organizationInput,
  type Organization,
  type OrganizationInput,
  type PlatformSettings,
} from "@/lib/validations/organization";

import { useLimitDefaults, useSaveOrganization } from "../data/queries";

interface OrganizationFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Null creates a new organization. */
  organization: Organization | null;
}

export function OrganizationForm({ open, onOpenChange, organization }: OrganizationFormProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerHeader
        title={organization ? "Edit organization" : "Create organization"}
        description={
          organization
            ? "Changes apply immediately."
            : "The contact is invited as the first tenant admin, and can add everyone else."
        }
      />
      <FormLoader organization={organization} onDone={() => onOpenChange(false)} />
    </Drawer>
  );
}

function FormLoader({ organization, onDone }: { organization: Organization | null; onDone: () => void }) {
  const defaults = useLimitDefaults();
  if (!defaults.data) return <Skeleton className="m-5 h-80 rounded-xl" />;

  return <Fields organization={organization} defaults={defaults.data} onDone={onDone} />;
}

interface FieldsProps {
  organization: Organization | null;
  defaults: PlatformSettings;
  onDone: () => void;
}

function Fields({ organization, defaults, onDone }: FieldsProps) {
  const router = useRouter();
  const save = useSaveOrganization();
  const { register, control, handleSubmit, formState } = useForm<OrganizationInput>({
    resolver: zodResolver(organizationInput),
    defaultValues: {
      name: organization?.name ?? "",
      industry: organization?.industry ?? "",
      contactName: organization?.contactName ?? "",
      contactEmail: organization?.contactEmail ?? "",
      aiCostCap: organization?.aiCostCap ?? defaults.defaultCostCap,
      aiTokenCap: organization?.aiTokenCap ?? defaults.defaultTokenCap,
    },
  });
  const { errors } = formState;

  const submit = handleSubmit((input) =>
    save.mutate(
      { id: organization?.id ?? null, input },
      {
        onSuccess: (saved) => {
          onDone();
          toast.success(organization ? "Organization updated" : `${saved.name} created`);
          if (!organization) router.push(`/organizations?org=${saved.id}`);
        },
      },
    ),
  );

  return (
    <DrawerForm onSubmit={submit}>
      <DrawerBody>
        {save.isError ? <Notice tone="critical">{getErrorMessage(save.error)}</Notice> : null}
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Name" error={errors.name?.message} {...register("name")} />
          <Controller
            control={control}
            name="industry"
            render={({ field }) => (
              <SelectField
                label="Industry"
                options={INDUSTRIES.map((value) => ({ value, label: value }))}
                value={field.value}
                onChange={field.onChange}
                error={errors.industry?.message}
              />
            )}
          />
          <TextField label="Contact name" autoComplete="off" error={errors.contactName?.message} {...register("contactName")} />
          <TextField label="Contact email" type="email" autoComplete="off" error={errors.contactEmail?.message} {...register("contactEmail")} />
          <TextField
            label="Monthly AI cost limit (USD)"
            type="number"
            min={0}
            hint="AI generation stops at this amount"
            error={errors.aiCostCap?.message}
            {...register("aiCostCap", { valueAsNumber: true })}
          />
          <TextField
            label="Monthly AI token limit"
            type="number"
            min={0}
            step={1000}
            error={errors.aiTokenCap?.message}
            {...register("aiTokenCap", { valueAsNumber: true })}
          />
        </div>
      </DrawerBody>
      <DrawerFooter>
        <DrawerCancel />
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Saving…" : organization ? "Save changes" : "Create organization"}
        </Button>
      </DrawerFooter>
    </DrawerForm>
  );
}
