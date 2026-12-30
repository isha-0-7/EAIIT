"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { RotateCcw } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { TextField } from "@/components/data-entry/field";
import { TemplatePicker } from "@/components/data-entry/template-picker";
import { Notice } from "@/components/feedback/notice";
import { DrawerBody, DrawerCancel, DrawerFooter, DrawerForm, DrawerHeader } from "@/components/layouts/drawer";
import { Button } from "@/components/ui/button";
import { CertificateArt } from "@/features/certificates/components/certificate-art";
import { CertificateDocument } from "@/features/certificates/components/certificate-document";
import { useSession } from "@/features/users/queries";
import { getErrorMessage } from "@/lib/api/types";
import { TEXT_LIMITS } from "@/lib/constants/limits";
import { CERTIFICATE_TEMPLATES, CERTIFICATE_TEXT, DESIGN_COLORS, type DesignColors } from "@/lib/constants/templates";
import { templateInput, type CustomTemplate, type TemplateInput } from "@/lib/validations/templates";

import { useSaveTemplate } from "../data/mutations";

const DESIGNS = CERTIFICATE_TEMPLATES.map(({ id, name }) => ({ id, name, preview: <CertificateArt template={id} hasLines className="w-full border-b" /> }));

const COLORS: { key: keyof DesignColors; label: string }[] = [
  { key: "main", label: "Main color" },
  { key: "second", label: "Second color" },
  { key: "paper", label: "Background" },
  { key: "ink", label: "Text" },
];

const SAMPLE = {
  id: "sample",
  code: "EAIIT-SAMPLE",
  learnerName: "Learner's name",
  courseTitle: "Course title",
  versionNumber: 1,
  score: 90,
  issuedAt: "2026-12-28T10:00:00.000Z",
};

function toValues(template: CustomTemplate | null): TemplateInput {
  if (!template) return { name: "", base: "marker", colors: DESIGN_COLORS.marker, ...CERTIFICATE_TEXT };
  const { name, base, colors, heading, statement } = template;

  return { name, base, colors, heading, statement };
}

/** Creates a template from a ready-made design, or changes one. The preview follows every change. */
export function TemplateForm({ template, onDone }: { template: CustomTemplate | null; onDone: () => void }) {
  const { data: session } = useSession();
  const save = useSaveTemplate();
  const { register, control, setValue, handleSubmit, formState } = useForm<TemplateInput>({
    resolver: zodResolver(templateInput),
    defaultValues: toValues(template),
  });
  const [base, colors, heading, statement] = useWatch({ control, name: ["base", "colors", "heading", "statement"] });
  const { errors, isSubmitted } = formState;
  const setColors = (value: DesignColors) => setValue("colors", { ...value }, { shouldDirty: true, shouldValidate: isSubmitted });

  return (
    <>
      <DrawerHeader title={template ? `Edit ${template.name}` : "New certificate template"} description="New certificates use your changes. Issued ones stay the same." />
      <DrawerForm
        onSubmit={handleSubmit((input) =>
          save.mutate({ id: template?.id ?? null, input }, {
            onSuccess: () => {
              toast.success(template ? "Template saved" : "Template created");
              onDone();
            },
          }),
        )}
      >
        <DrawerBody>
          {save.isError ? <Notice tone="critical">{getErrorMessage(save.error)}</Notice> : null}
          <CertificateDocument certificate={{ ...SAMPLE, orgName: session?.orgName ?? "", template: base, style: { colors, heading, statement } }} />
          <TextField label="Template name" isRequired maxLength={TEXT_LIMITS.template} autoComplete="off" error={errors.name?.message} {...register("name")} />
          <div className="space-y-1.5">
            <p aria-hidden className="text-sm font-semibold">Design</p>
            <TemplatePicker
              label="Design"
              name="certificate-design"
              options={DESIGNS}
              value={base}
              onChange={(id) => {
                const design = CERTIFICATE_TEMPLATES.find((item) => item.id === id);
                if (!design) return;
                setValue("base", design.id, { shouldDirty: true });
                // Every design has colors of its own, which the others don't suit.
                setColors(DESIGN_COLORS[design.id]);
              }}
              className="sm:grid-cols-3"
            />
          </div>
          <fieldset className="space-y-3">
            <legend className="mb-1.5 text-sm font-semibold">Colors</legend>
            <div className="grid grid-cols-2 gap-4">
              {COLORS.map(({ key, label }) => (
                <TextField
                  key={key}
                  label={label}
                  type="color"
                  className="cursor-pointer p-1"
                  value={colors[key]}
                  onChange={(event) => setColors({ ...colors, [key]: event.target.value })}
                  error={errors.colors?.[key]?.message}
                />
              ))}
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={() => setColors(DESIGN_COLORS[base])}>
              <RotateCcw /> Use the design&apos;s colors
            </Button>
          </fieldset>
          <TextField label="Heading" isRequired maxLength={TEXT_LIMITS.template} error={errors.heading?.message} {...register("heading")} />
          <TextField label="Sentence below the learner's name" isRequired error={errors.statement?.message} {...register("statement")} />
        </DrawerBody>
        <DrawerFooter>
          <DrawerCancel />
          <Button type="submit" disabled={save.isPending || (template !== null && !formState.isDirty)}>
            {save.isPending ? "Saving…" : template ? "Save changes" : "Create template"}
          </Button>
        </DrawerFooter>
      </DrawerForm>
    </>
  );
}
