"use client";

import { ChevronRight, Inbox } from "lucide-react";
import { useState } from "react";

import { Panel } from "@/components/design-system/panel";
import { StatusBadge } from "@/components/design-system/status-badge";
import { EmptyState } from "@/components/feedback/empty-state";
import { PanelSkeleton, RowsSkeleton } from "@/components/feedback/skeletons";
import { QueryView } from "@/components/feedback/query-view";
import { Drawer, DrawerBody, DrawerHeader } from "@/components/layouts/drawer";
import { ACTIVITY_TYPES } from "@/features/courses/activity-types";
import { ActivityIcon } from "@/features/courses/components/activity-icon";
import { plural } from "@/lib/utils/format";
import type { ActivityResponse } from "@/lib/validations/activity-responses";
import type { CourseDetail, Lesson } from "@/lib/validations/course";

import { useResponses } from "../../data/queries";
import { ResponseList } from "./response-list";

interface Group {
  lesson: Lesson;
  responses: ActivityResponse[];
  toGrade: number;
}

/** Uses the newest published copy of each activity, even if a later version dropped it. */
function groupByActivity(course: CourseDetail, responses: readonly ActivityResponse[]): Group[] {
  const lessons = new Map<string, Lesson>();
  for (const version of course.versions) {
    for (const lesson of version.content.modules.flatMap((module) => module.lessons)) {
      if (!lessons.has(lesson.id)) lessons.set(lesson.id, lesson);
    }
  }

  return [...lessons.values()].flatMap((lesson) => {
    const own = responses.filter((response) => response.lessonId === lesson.id);
    const toGrade = own.filter(({ data }) => data.type === "assignment" && !data.grade).length;
    return own.length ? [{ lesson, responses: own, toGrade }] : [];
  });
}

export function ResponsesTab({ course }: { course: CourseDetail }) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <QueryView query={useResponses(course.id)} skeleton={<PanelSkeleton><RowsSkeleton /></PanelSkeleton>}>
      {(responses) => {
        const groups = groupByActivity(course, responses);
        const open = groups.find((group) => group.lesson.id === openId);
        if (!groups.length) {
          return (
            <Panel>
              <EmptyState icon={Inbox} title="No responses yet" description="Answers, posts and work to grade show up here once learners take part." />
            </Panel>
          );
        }

        return (
          <>
            <Panel flush className="[&>div]:pt-0">
              <ul className="divide-y">
                {groups.map(({ lesson, responses: own, toGrade }) => (
                  <li key={lesson.id}>
                    <button
                      type="button"
                      onClick={() => setOpenId(lesson.id)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm outline-none first:rounded-t-xl hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset sm:px-5"
                    >
                      <span className="glossy grid size-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary-ink">
                        <ActivityIcon type={lesson.activity.type} className="size-4.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{lesson.title}</span>
                        <span className="block text-xs text-muted-foreground">
                          {ACTIVITY_TYPES[lesson.activity.type].label}, {plural(own.length, "response")}
                        </span>
                      </span>
                      {toGrade ? <StatusBadge tone="warning">{toGrade} to grade</StatusBadge> : null}
                      <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                    </button>
                  </li>
                ))}
              </ul>
            </Panel>
            <Drawer open={open !== undefined} onOpenChange={(isOpen) => !isOpen && setOpenId(null)}>
              {open ? (
                <>
                  <DrawerHeader title={open.lesson.title} description={`${ACTIVITY_TYPES[open.lesson.activity.type].label}, ${plural(open.responses.length, "response")}`} />
                  <DrawerBody>
                    <ResponseList courseId={course.id} activity={open.lesson.activity} responses={open.responses} />
                  </DrawerBody>
                </>
              ) : null}
            </Drawer>
          </>
        );
      }}
    </QueryView>
  );
}
