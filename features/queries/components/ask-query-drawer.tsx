"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { SelectField, TextareaField, TextField } from "@/components/data-entry/field";
import { Notice } from "@/components/feedback/notice";
import { Drawer, DrawerBody, DrawerCancel, DrawerFooter, DrawerForm, DrawerHeader } from "@/components/layouts/drawer";
import { Button } from "@/components/ui/button";
import { useSession } from "@/features/users/queries";
import { getErrorMessage } from "@/lib/api/types";
import type { Assignment } from "@/lib/validations/learning";
import { askInput, OTHER_COURSE, type AskInput } from "@/lib/validations/query";

import { useAskQuery } from "../queries";

interface AskFormProps {
  assignments: readonly Pick<Assignment, "id" | "courseTitle">[];
  /** The learner is in this course already, so there is nothing to choose. */
  isCourseFixed?: boolean;
  /** The activity that the learner is on. */
  lesson?: { id: string; title: string } | undefined;
  onClose: () => void;
}

export function AskQueryDrawer({ open, ...props }: AskFormProps & { open: boolean }) {
  const { data: session } = useSession();
  const managerName = session?.managerName;

  return (
    <Drawer open={open} onOpenChange={(next) => !next && props.onClose()}>
      <DrawerHeader title="Ask your manager" description={managerName ? `Your query goes to ${managerName}. You'll get a notification when they reply.` : undefined} />
      {managerName ? (
        <AskForm {...props} />
      ) : (
        <DrawerBody>
          <Notice tone="warning" title="You don't have a manager yet">Ask your administrator to assign one. Then you can send queries here.</Notice>
        </DrawerBody>
      )}
    </Drawer>
  );
}

function AskForm({ assignments, isCourseFixed = false, lesson, onClose }: AskFormProps) {
  const ask = useAskQuery();
  const only = isCourseFixed ? assignments[0] : undefined;
  const { register, control, setValue, handleSubmit, formState } = useForm<AskInput>({
    resolver: zodResolver(askInput),
    defaultValues: { assignmentId: only?.id ?? "", lessonId: lesson?.id ?? null, topic: "", subject: "", text: "" },
  });
  const [lessonId, assignmentId] = useWatch({ control, name: ["lessonId", "assignmentId"] });
  const { errors } = formState;

  return (
    <DrawerForm
      onSubmit={handleSubmit((input) =>
        ask.mutate(input, {
          onSuccess: () => {
            onClose();
            toast.success("Query sent", { description: "Find it under Queries." });
          },
        }),
      )}
    >
      <DrawerBody>
        {ask.isError ? <Notice tone="critical">{getErrorMessage(ask.error)}</Notice> : null}
        {only ? (
          <p className="rounded-xl bg-muted px-4 py-3 text-sm">
            <span className="block text-muted-foreground">Course</span>
            <span className="font-semibold">{only.courseTitle}</span>
          </p>
        ) : (
          <Controller
            control={control}
            name="assignmentId"
            render={({ field }) => (
              <SelectField label="Course" isRequired options={[...assignments.map(({ id, courseTitle }) => ({ value: id, label: courseTitle })), { value: OTHER_COURSE, label: "Others" }]} value={field.value ?? OTHER_COURSE} onChange={(value) => field.onChange(value === OTHER_COURSE ? null : value)} error={errors.assignmentId?.message} />
            )}
          />
        )}
        {assignmentId === null ? (
          <TextField label="What is it about?" isRequired hint="For example, building access or your account" error={errors.topic?.message} {...register("topic")} />
        ) : null}
        {lesson ? (
          <SelectField
            label="About"
            options={[{ value: lesson.id, label: lesson.title }, { value: "course", label: "The whole course" }]}
            value={lessonId ?? "course"}
            onChange={(value) => setValue("lessonId", value === "course" ? null : value)}
          />
        ) : null}
        <TextField label="Subject" isRequired error={errors.subject?.message} {...register("subject")} />
        <TextareaField label="Your question" isRequired rows={5} error={errors.text?.message} {...register("text")} />
      </DrawerBody>
      <DrawerFooter>
        <DrawerCancel />
        <Button type="submit" disabled={ask.isPending}>
          <Send /> {ask.isPending ? "Sending…" : "Send query"}
        </Button>
      </DrawerFooter>
    </DrawerForm>
  );
}
