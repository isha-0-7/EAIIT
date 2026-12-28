"use client";

import { BookOpen, Lock } from "lucide-react";
import Link from "next/link";

import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { QueryView } from "@/components/feedback/query-view";
import { buttonVariants } from "@/components/ui/button";
import { useCourse } from "@/features/courses/queries";
import { useUrlState } from "@/lib/utils/use-url-state";

import { DraftProvider } from "../context/draft-context";
import { Builder } from "./builder";
import { EditorSkeleton } from "./editor-skeleton";

export function EditorView() {
  const id = useUrlState().get("course");

  return id ? <LoadedEditor key={id} id={id} /> : <NoCourse />;
}

function LoadedEditor({ id }: { id: string }) {
  return (
    <QueryView query={useCourse(id)} skeleton={<EditorSkeleton />}>
      {(course) => {
        const isEditable = course.hasDraft && (course.status === "draft" || course.status === "changes_requested");
        if (!isEditable) {
          return (
            <Panel>
              <EmptyState
                icon={Lock}
                title={course.status === "published" ? "This version is published" : "This course is locked"}
                description={
                  course.status === "published"
                    ? "Published versions can't change. Create a new version from the course page to edit it."
                    : "It can't be edited while a review is open or once it's approved."
                }
                action={
                  <Link href={`/courses?course=${course.id}`} className={buttonVariants()}>
                    Open the course
                  </Link>
                }
              />
            </Panel>
          );
        }

        return (
          <DraftProvider key={course.workingVersion} course={course}>
            <Builder />
          </DraftProvider>
        );
      }}
    </QueryView>
  );
}

function NoCourse() {
  return (
    <Panel>
      <EmptyState
        icon={BookOpen}
        title="Choose a course to edit"
        description="Open a draft from your course list."
        action={
          <Link href="/courses" className={buttonVariants()}>
            Go to courses
          </Link>
        }
      />
    </Panel>
  );
}
