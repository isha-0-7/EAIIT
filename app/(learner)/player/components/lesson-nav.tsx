"use client";

import { Award, ChevronDown, Circle, CircleCheck, Info, ListChecks, Lock } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Panel } from "@/components/design-system/panel";
import { ACTIVITY_TYPES } from "@/features/courses/activity-types";
import { cn } from "@/lib/utils";
import { formatMinutes } from "@/lib/utils/format";
import type { PlayerData } from "@/lib/validations/learning";

interface LessonNavProps {
  data: PlayerData;
  selectedId: string;
  onSelect: (lessonId: string) => void;
}

const ITEM =
  "flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2.5 text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 hover:bg-accent";
const ACTIVE = "bg-primary-soft font-semibold text-primary-ink hover:bg-primary-soft";

export function LessonNav({ data, selectedId, onSelect }: LessonNavProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { assignment, modules, completedLessonIds } = data;
  const current = modules.flatMap((module) => module.lessons).find((lesson) => lesson.id === selectedId);
  const select = (id: string) => {
    setIsOpen(false);
    onSelect(id);
  };

  return (
    <Panel className="lg:sticky lg:top-6 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-3 rounded-lg text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:hidden"
      >
        <span className="min-w-0">
          <span className="block font-heading font-semibold">Activities</span>
          <span className="block truncate text-sm text-muted-foreground">{current?.title ?? "Overview"}</span>
        </span>
        <ChevronDown aria-hidden className={cn("size-5 shrink-0 transition-transform", isOpen && "rotate-180")} />
      </button>
      <nav aria-label="Activities" className={cn("space-y-5 lg:block", isOpen ? "mt-4" : "hidden")}>
        <button type="button" aria-current={current ? undefined : "page"} onClick={() => select("overview")} className={cn(ITEM, !current && ACTIVE)}>
          <Info aria-hidden className="mt-0.5 size-4 shrink-0" /> Overview
        </button>
        {modules.map((module) => (
          <div key={module.id}>
            <p className="px-2.5 text-sm font-semibold">{module.title}</p>
            <ul className="mt-1 space-y-0.5">
              {module.lessons.map((lesson) => {
                const isDone = completedLessonIds.includes(lesson.id);
                const Icon = isDone ? CircleCheck : Circle;
                return (
                  <li key={lesson.id}>
                    <button type="button" aria-current={lesson.id === selectedId ? "page" : undefined} onClick={() => select(lesson.id)} className={cn(ITEM, lesson.id === selectedId && ACTIVE)}>
                      <Icon aria-hidden className={cn("mt-0.5 size-4 shrink-0", isDone ? "text-success" : "text-muted-foreground")} />
                      <span className="min-w-0 flex-1">
                        {lesson.title}
                        {isDone ? <span className="sr-only"> (complete)</span> : null}
                        <span className="block text-xs font-normal text-muted-foreground">{ACTIVITY_TYPES[lesson.activity.type].label}, {formatMinutes(lesson.minutes)}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <div className="border-t pt-3">
          {assignment.certificateId ? (
            <Link href={`/certificates?certificate=${assignment.certificateId}`} className={ITEM}>
              <Award aria-hidden className="mt-0.5 size-4 shrink-0 text-success" /> Your certificate
            </Link>
          ) : completedLessonIds.length >= assignment.totalLessons ? (
            <Link href={`/quiz?assignment=${assignment.id}`} className={ITEM}>
              <ListChecks aria-hidden className="mt-0.5 size-4 shrink-0 text-primary-ink" /> Quiz
            </Link>
          ) : (
            <p className="flex items-start gap-2.5 px-2.5 py-2 text-sm text-muted-foreground">
              <Lock aria-hidden className="mt-0.5 size-4 shrink-0" /> The quiz opens when every activity is complete
            </p>
          )}
        </div>
      </nav>
    </Panel>
  );
}
