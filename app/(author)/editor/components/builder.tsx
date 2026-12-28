"use client";

import { Eye, Info, ListChecks, ListTree } from "lucide-react";

import { LessonTrack } from "@/components/design-system/lesson-track";
import { PageHeader } from "@/components/layouts/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CoursePreview } from "@/features/courses/components/course-preview";
import { formatMinutes, plural } from "@/lib/utils/format";
import { useUrlState } from "@/lib/utils/use-url-state";

import { useDraft } from "../context/draft-context";
import { ContentTab } from "./content-tab";
import { DetailsForm } from "./details-form";
import { QuizBuilder } from "./quiz-builder";
import { SaveStatus } from "./save-status";
import { SubmitButton } from "./submit-button";

const VIEWS = [
  { value: "content", label: "Content", icon: ListTree },
  { value: "quiz", label: "Quiz", icon: ListChecks },
  { value: "details", label: "Details", icon: Info },
  { value: "preview", label: "Preview", icon: Eye },
];

export function Builder() {
  const { course, content } = useDraft();
  const { get, set } = useUrlState();
  const view = VIEWS.some(({ value }) => value === get("view")) ? get("view") : "content";
  const perModule = content.modules.map((module) => module.lessons.length);
  const lessons = content.modules.flatMap((module) => module.lessons);
  const minutes = lessons.reduce((sum, lesson) => sum + lesson.minutes, 0);

  return (
    <div className="space-y-5">
      <PageHeader
        title={content.title || "Untitled course"}
        crumbs={[
          { label: "Courses", href: "/courses" },
          { label: `Version ${course.workingVersion}`, href: `/courses?course=${course.id}` },
        ]}
        description={`${plural(lessons.length, "activity", "activities")} in ${plural(perModule.length, "module")}, ${formatMinutes(minutes)}, ${plural(content.quiz.questions.length, "quiz question")}`}
        actions={
          <>
            <SaveStatus />
            <SubmitButton />
          </>
        }
      />
      <LessonTrack modules={perModule} label={`${plural(lessons.length, "activity", "activities")} in ${plural(perModule.length, "module")}`} />
      <Tabs value={view} onValueChange={(value) => set({ view: value === "content" ? "" : String(value) })} className="gap-4">
        <TabsList className="w-full sm:w-fit">
          {VIEWS.map(({ value, label, icon: Icon }) => (
            <TabsTrigger key={value} value={value}>
              <Icon aria-hidden className="max-sm:hidden" /> {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="content"><ContentTab /></TabsContent>
        <TabsContent value="quiz"><QuizBuilder /></TabsContent>
        <TabsContent value="details"><DetailsForm /></TabsContent>
        <TabsContent value="preview"><CoursePreview content={content} /></TabsContent>
      </Tabs>
    </div>
  );
}
