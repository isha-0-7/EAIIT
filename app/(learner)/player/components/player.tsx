"use client";

import { useState } from "react";

import { LessonTrack } from "@/components/design-system/lesson-track";
import { PageHeader } from "@/components/layouts/page-header";
import { DueBadge } from "@/features/learning/components/assignment-status";
import { useUrlState } from "@/lib/utils/use-url-state";
import type { PlayerData } from "@/lib/validations/learning";
import { scrollPageToTop } from "@/lib/utils/page-scroll";

import { useSaveProgress } from "../data/queries";
import { CourseOverview } from "./course-overview";
import { LessonNav } from "./lesson-nav";
import { LessonPane } from "./lesson-pane";

export const OVERVIEW = "overview";

/** Goes on to the next lesson when the last one was read to the end. */
function getResumePoint({ modules, lastLessonId, lastPosition, completedLessonIds }: PlayerData) {
  const lessons = modules.flatMap((module) => module.lessons);
  const next = lessons[lessons.findIndex((lesson) => lesson.id === lastLessonId) + 1];
  const isFinished = lastLessonId !== null && lastPosition >= 1 && completedLessonIds.includes(lastLessonId);

  return isFinished && next ? { lessonId: next.id, position: 0 } : { lessonId: lastLessonId, position: lastPosition };
}

export function Player({ data }: { data: PlayerData }) {
  const { assignment, modules, completedLessonIds } = data;
  const { get, set } = useUrlState();
  // Where the learner stopped last time. Later saves must not move it.
  const [resume] = useState(() => getResumePoint(data));
  const save = useSaveProgress(assignment.id);

  const lessons = modules.flatMap((module) => module.lessons);
  const requested = get("lesson") || resume.lessonId || OVERVIEW;
  const index = lessons.findIndex((item) => item.id === requested);
  const lesson = lessons[index];

  const unfinished = lessons.find((item) => !completedLessonIds.includes(item.id));

  const open = (lessonId: string) => {
    set({ lesson: lessonId }, { push: true });
    scrollPageToTop();
  };

  return (
    <div className="space-y-5">
      <PageHeader title={assignment.courseTitle} crumbs={[{ label: "My learning", href: "/my-learning" }]} meta={<DueBadge assignment={assignment} />} />
      <div className="flex items-center gap-4">
        <LessonTrack modules={assignment.lessonsPerModule} completed={completedLessonIds.length} size="md" />
        <p className="shrink-0 text-sm text-muted-foreground tabular-nums">
          {completedLessonIds.length} of {lessons.length} activities
        </p>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <LessonNav data={data} selectedId={lesson?.id ?? OVERVIEW} onSelect={open} />
        {lesson ? (
          <LessonPane
            key={lesson.id}
            lesson={lesson}
            assignmentId={assignment.id}
            isCompleted={completedLessonIds.includes(lesson.id)}
            isLast={index === lessons.length - 1}
            isCourseDone={!unfinished}
            startPosition={lesson.id === resume.lessonId ? resume.position : 0}
            save={save}
            onPrevious={() => open(lessons[index - 1]?.id ?? OVERVIEW)}
            onNext={() => {
              const next = lessons[index + 1];
              if (next) open(next.id);
            }}
            onUnfinished={() => unfinished && open(unfinished.id)}
          />
        ) : (
          <CourseOverview
            data={data}
            onStart={() => {
              const next = unfinished ?? lessons[0];
              if (next) open(next.id);
            }}
          />
        )}
      </div>
    </div>
  );
}
