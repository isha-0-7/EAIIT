"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { SelectField, TextField } from "@/components/data-entry/field";
import { PeoplePicker } from "@/components/data-entry/people-picker";
import { ErrorState } from "@/components/feedback/error-state";
import { Notice } from "@/components/feedback/notice";
import { Drawer, DrawerBody, DrawerCancel, DrawerFooter, DrawerForm, DrawerHeader } from "@/components/layouts/drawer";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/types";
import { TEXT_LIMITS } from "@/lib/constants/limits";
import { useUrlState } from "@/lib/utils/use-url-state";
import { cohortInput, type Cohort, type CohortInput } from "@/lib/validations/cohort";

import { useCohortOptions, useSaveCohort } from "../data/queries";

interface CohortDrawerProps {
  open: boolean;
  /** Leave out to create a new cohort. */
  cohort?: Cohort;
  onClose: () => void;
}

export function CohortDrawer({ open, cohort, onClose }: CohortDrawerProps) {
  return (
    <Drawer open={open} onOpenChange={(next) => !next && onClose()}>
      <DrawerHeader title={cohort ? "Edit cohort" : "Create cohort"} description="Learners get a notification when you add them." />
      <CohortForm cohort={cohort} onDone={onClose} />
    </Drawer>
  );
}

function CohortForm({ cohort, onDone }: { cohort: Cohort | undefined; onDone: () => void }) {
  const { set } = useUrlState();
  const choices = useCohortOptions();
  const options = choices.data;
  const save = useSaveCohort();
  const { register, control, setValue, handleSubmit, formState } = useForm<CohortInput>({
    resolver: zodResolver(cohortInput),
    defaultValues: { name: cohort?.name ?? "", courseId: cohort?.courseId ?? "", learnerIds: cohort?.members.map(({ id }) => id) ?? [] },
  });
  const courseId = useWatch({ control, name: "courseId" });
  const course = options?.courses.find(({ id }) => id === courseId);
  const learners = options?.learners.filter(({ id }) => course?.learnerIds.includes(id));
  const { errors } = formState;

  if (choices.isError) return <ErrorState error={choices.error} onRetry={() => void choices.refetch()} />;

  return (
    <DrawerForm
      onSubmit={handleSubmit((input) =>
        save.mutate({ ...input, id: cohort?.id ?? null }, {
          onSuccess: ({ id, name }) => {
            onDone();
            toast.success(cohort ? "Cohort saved" : `${name} created`);
            if (!cohort) set({ cohort: id }, { push: true });
          },
        }),
      )}
    >
      <DrawerBody className="flex flex-col">
        {save.isError ? <Notice tone="critical">{getErrorMessage(save.error)}</Notice> : null}
        {options && !options.courses.length ? (
          <Notice tone="warning" title="Your team has no courses yet">An administrator has to assign a course to your learners first.</Notice>
        ) : null}
        <TextField label="Cohort name" isRequired maxLength={TEXT_LIMITS.name} hint="For example, Branch staff, January" error={errors.name?.message} {...register("name")} />
        <Controller
          control={control}
          name="courseId"
          render={({ field }) => (
            <SelectField
              label="Course"
              isRequired
              hint="Courses that are assigned to your team"
              options={(options?.courses ?? []).map(({ id, title }) => ({ value: id, label: title }))}
              value={field.value}
              onChange={(next) => {
                field.onChange(next);
                // Not everyone has every course.
                setValue("learnerIds", []);
              }}
              error={errors.courseId?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="learnerIds"
          render={({ field }) => (
            <PeoplePicker people={learners} value={field.value} onChange={field.onChange} error={errors.learnerIds?.message} emptyText={courseId ? "No learners match" : "Choose a course first"} />
          )}
        />
      </DrawerBody>
      <DrawerFooter>
        <DrawerCancel />
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Saving…" : cohort ? "Save changes" : "Create cohort"}
        </Button>
      </DrawerFooter>
    </DrawerForm>
  );
}
