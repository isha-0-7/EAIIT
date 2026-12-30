"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { TextareaField, TextField } from "@/components/data-entry/field";
import { Notice } from "@/components/feedback/notice";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/types";
import { TEXT_LIMITS } from "@/lib/constants/limits";
import { gradeForm, type ActivityResponse, type GradeInput } from "@/lib/validations/activity-responses";

import { useGrade } from "../../data/queries";

interface GradeFormProps {
  courseId: string;
  response: ActivityResponse;
  maxPoints: number;
  passPoints: number;
}

export function GradeForm({ courseId, response, maxPoints, passPoints }: GradeFormProps) {
  const grade = response.data.type === "assignment" ? response.data.grade : null;
  const [isOpen, setIsOpen] = useState(!grade);
  const save = useGrade(courseId, response.id);
  const { register, handleSubmit, formState } = useForm<GradeInput>({
    resolver: zodResolver(gradeForm(maxPoints, passPoints)),
    defaultValues: { comment: grade?.comment ?? "", ...(grade && { points: grade.points }) },
  });

  if (!isOpen) {
    return (
      <Button variant="outline" onClick={() => setIsOpen(true)}>
        Change grade
      </Button>
    );
  }

  return (
    <form
      noValidate
      className="space-y-4 border-t pt-4"
      onSubmit={handleSubmit((input) =>
        save.mutate(input, {
          onSuccess: () => {
            setIsOpen(false);
            toast.success(`Graded ${response.userName}'s work`);
          },
        }),
      )}
    >
      {save.isError ? <Notice tone="critical">{getErrorMessage(save.error)}</Notice> : null}
      <TextField label={`Points out of ${maxPoints}`} isRequired hint={`${passPoints} or more is a pass`} type="number" min={0} max={maxPoints} error={formState.errors.points?.message} {...register("points", { valueAsNumber: true })} />
      <TextareaField label="Comment" hint="Required when the work doesn't pass" rows={3} maxLength={TEXT_LIMITS.notes} error={formState.errors.comment?.message} {...register("comment")} />
      <Button type="submit" disabled={save.isPending}>
        {save.isPending ? "Saving…" : "Save grade"}
      </Button>
    </form>
  );
}
