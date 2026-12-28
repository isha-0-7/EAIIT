"use client";

import { useQueryClient } from "@tanstack/react-query";
import { createContext, use, useEffect, useMemo, useReducer, useState, useSyncExternalStore } from "react";

import { courseQueries } from "@/features/courses/queries";
import type { CourseContent, CourseDetail } from "@/lib/validations/course";

import { saveDraft } from "../data/api";
import { Autosaver, type SaveState } from "../data/autosaver";
import { draftReducer, type DraftAction } from "./draft-reducer";

interface DraftValue {
  course: CourseDetail;
  content: CourseContent;
  dispatch: React.Dispatch<DraftAction>;
  save: SaveState;
  /** Saves now. Resolves to false when the draft couldn't be stored. */
  flush: () => Promise<boolean>;
}

const DraftContext = createContext<DraftValue | null>(null);

/**
 * Holds the unsaved edits, like a form does. The server copy stays in the
 * query cache, which is updated after each save.
 */
export function DraftProvider({ course, children }: { course: CourseDetail; children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [content, dispatch] = useReducer(draftReducer, course.content);
  const [autosaver] = useState(
    () =>
      new Autosaver(
        async (next, revision) => {
          const saved = await saveDraft(course.id, next, revision);
          queryClient.setQueryData(courseQueries.detail(course.id).queryKey, (current) =>
            current && {
              ...current,
              ...saved,
              content: next,
              title: next.title,
              description: next.description,
              category: next.category,
              thumbnailAssetId: next.thumbnailAssetId,
              coverTemplate: next.coverTemplate,
              lessonsPerModule: next.modules.map((module) => module.lessons.length),
              minutes: next.modules.flatMap((module) => module.lessons).reduce((sum, lesson) => sum + lesson.minutes, 0),
              questionCount: next.quiz.questions.length,
            },
          );
          return saved;
        },
        course.content,
        course.revision,
      ),
  );
  const save = useSyncExternalStore(autosaver.subscribe, autosaver.getState, autosaver.getState);

  useEffect(() => autosaver.update(content), [autosaver, content]);

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") void autosaver.flush();
    };
    const onLeave = (event: BeforeUnloadEvent) => {
      if (autosaver.getState().status !== "saved") event.preventDefault();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("beforeunload", onLeave);

    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("beforeunload", onLeave);
      // Runs when the author opens another page, too.
      void autosaver.flush();
    };
  }, [autosaver]);

  const value = useMemo(
    () => ({ course, content, dispatch, save, flush: autosaver.flush }),
    [course, content, save, autosaver],
  );

  return <DraftContext value={value}>{children}</DraftContext>;
}

export function useDraft(): DraftValue {
  const value = use(DraftContext);
  if (!value) throw new Error("useDraft must be used inside DraftProvider");

  return value;
}
