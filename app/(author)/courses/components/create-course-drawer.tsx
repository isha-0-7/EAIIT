"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";

import { SelectField, TextareaField, TextField } from "@/components/data-entry/field";
import { Notice } from "@/components/feedback/notice";
import { Drawer, DrawerBody, DrawerCancel, DrawerFooter, DrawerForm, DrawerHeader } from "@/components/layouts/drawer";
import { Button } from "@/components/ui/button";
import { useCreateCourse } from "@/features/courses/mutations";
import { getErrorMessage } from "@/lib/api/types";
import { TEXT_LIMITS } from "@/lib/constants/limits";
import { COURSE_CATEGORIES } from "@/lib/constants/options";
import { createCourseInput, type CreateCourseInput } from "@/lib/validations/course";

interface CreateCourseDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateCourseDrawer({ open, onOpenChange }: CreateCourseDrawerProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerHeader title="Create course" description="You can change all of this later." />
      <CreateForm onDone={() => onOpenChange(false)} />
    </Drawer>
  );
}

function CreateForm({ onDone }: { onDone: () => void }) {
  const router = useRouter();
  const create = useCreateCourse();
  const { register, control, handleSubmit, formState } = useForm<CreateCourseInput>({
    resolver: zodResolver(createCourseInput),
    defaultValues: { title: "", description: "", category: "" },
  });
  const { errors } = formState;

  return (
    <DrawerForm
      onSubmit={handleSubmit((input) =>
        create.mutate(input, {
          onSuccess: (course) => {
            onDone();
            router.push(`/editor?course=${course.id}`);
          },
        }),
      )}
    >
      <DrawerBody>
        {create.isError ? <Notice tone="critical">{getErrorMessage(create.error)}</Notice> : null}
        <TextField label="Title" isRequired error={errors.title?.message} {...register("title")} />
        <TextareaField label="Description" maxLength={TEXT_LIMITS.description} hint="Tell learners what they will be able to do" rows={3} error={errors.description?.message} {...register("description")} />
        <Controller
          control={control}
          name="category"
          render={({ field }) => (
            <SelectField
              label="Category"
              isRequired
              options={COURSE_CATEGORIES.map((value) => ({ value, label: value }))}
              value={field.value}
              onChange={field.onChange}
              error={errors.category?.message}
            />
          )}
        />
      </DrawerBody>
      <DrawerFooter>
        <DrawerCancel />
        <Button type="submit" disabled={create.isPending}>
          {create.isPending ? "Creating…" : "Create course"}
        </Button>
      </DrawerFooter>
    </DrawerForm>
  );
}
