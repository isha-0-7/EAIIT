"use client";

import { CircleAlert, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { LessonTrack } from "@/components/design-system/lesson-track";
import { Drawer, DrawerBody, DrawerCancel, DrawerFooter, DrawerHeader } from "@/components/layouts/drawer";
import { Button } from "@/components/ui/button";
import { useSubmitCourse } from "@/features/courses/mutations";
import { getErrorMessage } from "@/lib/api/types";
import { findProblems } from "@/lib/validations/course-problems";

import { useDraft } from "../context/draft-context";

export function SubmitButton() {
  const router = useRouter();
  const { course, content, flush } = useDraft();
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const submit = useSubmitCourse();
  const problems = findProblems(content);

  const confirm = async () => {
    setIsSaving(true);
    const isSaved = await flush();
    setIsSaving(false);
    if (!isSaved) {
      setIsOpen(false);
      return;
    }
    // The editor closes once the course is locked, and callbacks passed to
    // `mutate` don't run after that. A promise always settles.
    try {
      await submit.mutateAsync(course.id);
      toast.success("Submitted for review");
      router.push(`/courses?course=${course.id}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>
        <Send /> Submit for review
      </Button>
      <Drawer open={isOpen} onOpenChange={setIsOpen}>
        <DrawerHeader
          title={problems.length ? "Finish these first" : "Submit for review?"}
          description={
            problems.length
              ? "The course can go to a reviewer once this is done."
              : "The course is locked until a reviewer approves it or sends it back."
          }
        />
        <DrawerBody>
          {problems.length ? (
            <ul className="space-y-2.5 text-sm">
              {problems.map((problem) => (
                <li key={problem} className="flex gap-2.5">
                  <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-warning" /> {problem}
                </li>
              ))}
            </ul>
          ) : (
            <div className="space-y-2.5">
              <p className="font-semibold">{content.title}</p>
              <LessonTrack modules={content.modules.map((module) => module.lessons.length)} size="md" />
            </div>
          )}
        </DrawerBody>
        <DrawerFooter>
          <DrawerCancel>{problems.length ? "Keep editing" : "Cancel"}</DrawerCancel>
          {problems.length ? null : (
            <Button disabled={isSaving || submit.isPending} onClick={() => void confirm()}>
              Submit for review
            </Button>
          )}
        </DrawerFooter>
      </Drawer>
    </>
  );
}
