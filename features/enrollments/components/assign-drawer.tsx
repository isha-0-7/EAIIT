"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { SelectField, TextField, type Option } from "@/components/data-entry/field";
import { Notice } from "@/components/feedback/notice";
import { Drawer, DrawerBody, DrawerCancel, DrawerFooter, DrawerForm, DrawerHeader } from "@/components/layouts/drawer";
import { Button } from "@/components/ui/button";
import { usePublishCourse } from "@/features/courses/mutations";
import { getErrorMessage } from "@/lib/api/types";
import { addDays, plural, toDay } from "@/lib/utils/format";
import type { CourseDetail } from "@/lib/validations/course";
import { assignInput, type AssignInput } from "@/lib/validations/learning";

import { useAssignCourse } from "../queries";
import { LearnerPicker } from "./learner-picker";

const DEFAULT_DAYS = 30;

/** Either one fixed course, or courses to choose from. */
type CourseChoice =
  | { course: CourseDetail; courses?: never; initialCourseId?: never }
  | {
      course?: never;
      courses: readonly Option[];
      /** A course to start with. Any other value is ignored. */
      initialCourseId: string;
    };

type AssignDrawerProps = CourseChoice & { open: boolean; onClose: () => void };

export function AssignDrawer({ open, onClose, ...choice }: AssignDrawerProps) {
  return (
    <Drawer open={open} onOpenChange={(next) => !next && onClose()}>
      <DrawerHeader title={choice.course ? `Assign ${choice.course.title}` : "Assign a course"} description="Learners are notified, and find it on their home page." />
      <AssignForm {...choice} onDone={onClose} />
    </Drawer>
  );
}

function AssignForm({ course, courses, initialCourseId, onDone }: CourseChoice & { onDone: () => void }) {
  const publish = usePublishCourse();
  const assign = useAssignCourse();
  // Learners only ever get a published version.
  const needsPublishing = course?.status === "approved";
  const isPending = publish.isPending || assign.isPending;
  const error = publish.error ?? assign.error;
  const { register, control, handleSubmit, formState } = useForm<AssignInput>({
    resolver: zodResolver(assignInput),
    defaultValues: {
      courseId: course?.id ?? (initialCourseId?.startsWith("crs_") ? initialCourseId : ""),
      learnerIds: [],
      dueDate: toDay(addDays(new Date(), DEFAULT_DAYS)),
    },
  });
  const { errors } = formState;

  const submit = async (input: AssignInput) => {
    try {
      if (needsPublishing) await publish.mutateAsync(input.courseId);
      const { created, skipped } = await assign.mutateAsync(input);
      onDone();
      const already = skipped ? `${plural(skipped, "learner")} already had it.` : "";
      if (created) toast.success(`Assigned to ${plural(created, "learner")}`, { description: already });
      else toast.info("Nothing new to assign", { description: already });
    } catch {
      // The form shows `error`.
    }
  };

  return (
    <DrawerForm onSubmit={handleSubmit(submit)}>
      <DrawerBody className="flex flex-col">
        {error ? <Notice tone="critical">{getErrorMessage(error)}</Notice> : null}
        {needsPublishing ? (
          <Notice title={`Version ${course.workingVersion} will be published first`}>
            Learners get the published version. It can&apos;t be changed afterwards, so later edits create a new version.
          </Notice>
        ) : null}
        {courses ? (
          <Controller
            control={control}
            name="courseId"
            render={({ field }) => (
              <SelectField label="Course" isRequired hint="Only published courses can be assigned" options={courses} value={field.value} onChange={field.onChange} error={errors.courseId?.message} />
            )}
          />
        ) : null}
        <Controller
          control={control}
          name="learnerIds"
          render={({ field }) => <LearnerPicker value={field.value} onChange={field.onChange} error={errors.learnerIds?.message} />}
        />
        <TextField label="Due date" isRequired type="date" min={toDay(new Date())} error={errors.dueDate?.message} {...register("dueDate")} />
      </DrawerBody>
      <DrawerFooter>
        <DrawerCancel />
        <Button type="submit" disabled={isPending}>
          {isPending ? "Assigning…" : needsPublishing ? "Publish and assign" : "Assign course"}
        </Button>
      </DrawerFooter>
    </DrawerForm>
  );
}
