"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Sparkles } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { SelectField, TextField } from "@/components/data-entry/field";
import { FileDrop } from "@/components/data-entry/file-drop";
import { LessonTrack } from "@/components/design-system/lesson-track";
import { Panel } from "@/components/design-system/panel";
import { Notice } from "@/components/feedback/notice";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { getErrorMessage } from "@/lib/api/types";
import { TEXT_LIMITS } from "@/lib/constants/limits";
import { cleanLine } from "@/lib/utils/clean-text";
import { plural } from "@/lib/utils/format";
import { aiOptionsSchema, type AiOptions } from "@/lib/validations/ai";

import { useGenerate } from "../data/queries";

const ACCEPT = [".pdf", ".docx", ".txt", ".md"];
const MAX_BYTES = 20 * 1024 * 1024;
const TONES = [
  { value: "plain", label: "Plain and direct" },
  { value: "formal", label: "Formal" },
  { value: "conversational", label: "Conversational" },
];
const range = (min: number, max: number) =>
  Array.from({ length: max - min + 1 }, (_, i) => ({ value: String(min + i), label: String(min + i) }));

export function GenerateForm({ onStarted }: { onStarted: (jobId: string) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [isApproved, setIsApproved] = useState(false);
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const generate = useGenerate();
  const { register, control, handleSubmit, setValue, getValues, formState } = useForm<AiOptions>({
    resolver: zodResolver(aiOptionsSchema),
    defaultValues: { title: "", audience: "", tone: "plain", moduleCount: 3, lessonsPerModule: 2, questionCount: 5, passMark: 80 },
  });
  const { errors } = formState;
  const [moduleCount, lessonsPerModule] = useWatch({ control, name: ["moduleCount", "lessonsPerModule"] });

  const chooseFile = (next: File | null) => {
    setFile(next);
    if (next && !getValues("title")) {
      const name = cleanLine(next.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ")).slice(0, TEXT_LIMITS.line);
      setValue("title", name.charAt(0).toUpperCase() + name.slice(1), { shouldValidate: true });
    }
  };
  const start = handleSubmit((options) => {
    if (!file || !isApproved) return;
    generate.mutate({ file, options, idempotencyKey }, { onSuccess: (job) => onStarted(job.id) });
  });

  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={(event) => {
        setWasSubmitted(true);
        void start(event);
      }}
    >
      {generate.isError ? <Notice tone="critical">{getErrorMessage(generate.error)}</Notice> : null}
      <Panel title="Source document" description="The course is based on this document only.">
        <div className="space-y-4">
          <FileDrop
            label="Choose a document or drop it here"
            hint="PDF, DOCX, TXT or MD, up to 20 MB"
            accept={ACCEPT}
            maxBytes={MAX_BYTES}
            file={file}
            onChange={chooseFile}
            error={wasSubmitted && !file ? "Choose a document" : undefined}
          />
          <div>
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <Checkbox checked={isApproved} onCheckedChange={setIsApproved} className="mt-0.5" />
              <span>This document is approved for training use, and it contains no personal or confidential customer data.</span>
            </label>
            {wasSubmitted && !isApproved ? (
              <p role="alert" className="mt-1.5 text-[0.8125rem] font-medium text-critical">Confirm that the document is approved</p>
            ) : null}
          </div>
        </div>
      </Panel>
      <Panel title="Course options">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Course title" isRequired error={errors.title?.message} {...register("title")} />
          <TextField label="Who it's for" isRequired placeholder="New branch staff" error={errors.audience?.message} {...register("audience")} />
          <Controller control={control} name="tone" render={({ field }) => <SelectField label="Writing style" options={TONES} value={field.value} onChange={field.onChange} />} />
          <Controller control={control} name="questionCount" render={({ field }) => <SelectField label="Quiz questions" options={range(3, 10)} value={String(field.value)} onChange={(value) => field.onChange(Number(value))} />} />
          <Controller control={control} name="moduleCount" render={({ field }) => <SelectField label="Modules" options={range(2, 5)} value={String(field.value)} onChange={(value) => field.onChange(Number(value))} />} />
          <Controller control={control} name="lessonsPerModule" render={({ field }) => <SelectField label="Lessons in each module" options={range(1, 4)} value={String(field.value)} onChange={(value) => field.onChange(Number(value))} />} />
          <TextField label="Pass mark (%)" isRequired type="number" min={1} max={100} error={errors.passMark?.message} {...register("passMark", { valueAsNumber: true })} />
        </div>
        <div className="mt-6 space-y-2 rounded-xl bg-muted p-4">
          <p className="text-sm font-semibold">
            {plural(moduleCount * lessonsPerModule, "lesson")} in {plural(moduleCount, "module")}
          </p>
          <LessonTrack modules={Array.from({ length: moduleCount }, () => lessonsPerModule)} size="md" />
        </div>
      </Panel>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Button type="submit" size="lg" disabled={generate.isPending}>
          <Sparkles /> {generate.isPending ? "Starting…" : "Generate draft"}
        </Button>
        <p className="text-sm text-muted-foreground">The result is always a draft. Only a reviewer can approve it.</p>
      </div>
    </form>
  );
}
