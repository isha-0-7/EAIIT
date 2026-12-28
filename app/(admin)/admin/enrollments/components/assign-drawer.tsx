"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { SelectField, TextField, type Option } from "@/components/data-entry/field";
import { Notice } from "@/components/feedback/notice";
import { Drawer, DrawerBody, DrawerCancel, DrawerFooter, DrawerForm, DrawerHeader } from "@/components/layouts/drawer";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/types";
import { addDays, plural, toDay } from "@/lib/utils/format";
import { assignInput, type AssignInput } from "@/lib/validations/learning";

import { useAssignCourse } from "../data/queries";
import { LearnerPicker } from "./learner-picker";

const DEFAULT_DAYS = 30;

interface AssignDrawerProps {
  open: boolean;
  /** A course to start with. Any other value is ignored. */
  initialCourseId: string;
  courses: readonly Option[];
  onClose: () => void;
}

export function AssignDrawer({ open, initialCourseId, courses, onClose }: AssignDrawerProps) {
  return (
    <Drawer open={open} onOpenChange={(next) => !next && onClose()}>
      <DrawerHeader title="Assign a course" description="Learners are notified, and find it on their home page." />
      <AssignForm initialCourseId={initialCourseId} courses={courses} onDone={onClose} />
    </Drawer>
  );
}

interface AssignFormProps {
  initialCourseId: string;
  courses: readonly Option[];
  onDone: () => void;
}

function AssignForm({ initialCourseId, courses, onDone }: AssignFormProps) {
  const assign = useAssignCourse();
  const { register, control, handleSubmit, formState } = useForm<AssignInput>({
    resolver: zodResolver(assignInput),
    defaultValues: {
      courseId: initialCourseId.startsWith("crs_") ? initialCourseId : "",
      learnerIds: [],
      dueDate: toDay(addDays(new Date(), DEFAULT_DAYS)),
    },
  });
  const { errors } = formState;

  return (
    <DrawerForm
      onSubmit={handleSubmit((input) =>
        assign.mutate(input, {
          onSuccess: ({ created, skipped }) => {
            onDone();
            const already = skipped ? `${plural(skipped, "learner")} already had it.` : "";
            if (created) toast.success(`Assigned to ${plural(created, "learner")}`, { description: already });
            else toast.info("Nothing new to assign", { description: already });
          },
        }),
      )}
    >
      <DrawerBody className="flex flex-col">
        {assign.isError ? <Notice tone="critical">{getErrorMessage(assign.error)}</Notice> : null}
        <Controller
          control={control}
          name="courseId"
          render={({ field }) => (
            <SelectField label="Course" hint="Only published courses can be assigned" options={courses} value={field.value} onChange={field.onChange} error={errors.courseId?.message} />
          )}
        />
        <Controller
          control={control}
          name="learnerIds"
          render={({ field }) => <LearnerPicker value={field.value} onChange={field.onChange} error={errors.learnerIds?.message} />}
        />
        <TextField label="Due date" type="date" min={toDay(new Date())} error={errors.dueDate && "Choose a date"} {...register("dueDate")} />
      </DrawerBody>
      <DrawerFooter>
        <DrawerCancel />
        <Button type="submit" disabled={assign.isPending}>
          {assign.isPending ? "Assigning…" : "Assign course"}
        </Button>
      </DrawerFooter>
    </DrawerForm>
  );
}
