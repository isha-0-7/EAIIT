"use client";

import { Award, ChevronDown, Info, ListChecks, Lock } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { LessonTrack } from "@/components/design-system/lesson-track";
import { cn } from "@/lib/utils";
import { plural } from "@/lib/utils/format";
import type { PlayerData } from "@/lib/validations/learning";

import { LessonNavItem, NAV_ITEM, NAV_ITEM_ACTIVE } from "./lesson-nav-item";

interface LessonNavProps {
  data: PlayerData;
  selectedId: string;
  onSelect: (lessonId: string) => void;
}

/** The course's contents and the learner's progress. It folds up on small screens. */
export function LessonNav({ data, selectedId, onSelect }: LessonNavProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { assignment, modules, completedLessonIds } = data;
  const done = completedLessonIds.length;
  const current = modules.flatMap((module) => module.lessons).find((lesson) => lesson.id === selectedId);
  const select = (id: string) => {
    setIsOpen(false);
    onSelect(id);
  };

  return (
    <section className="surface flex min-w-0 flex-col overflow-hidden rounded-xl lg:sticky lg:top-5 lg:h-(--player-height)">
      <div className="on-frame bg-frame shrink-0 space-y-3 p-4 text-sidebar-foreground">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="font-heading text-base font-semibold">Your progress</p>
            <p className="text-sm">
              {done} of {plural(assignment.totalLessons, "activity", "activities")}
            </p>
          </div>
          <p className="font-heading text-2xl leading-none font-bold text-highlight tabular-nums">
            {Math.round((done / Math.max(1, assignment.totalLessons)) * 100)}%
          </p>
        </div>
        <LessonTrack modules={assignment.lessonsPerModule} completed={done} className="[&_.bg-primary-strong]:bg-highlight [&_.bg-track]:bg-white/25" />
      </div>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-3 p-4 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset lg:hidden"
      >
        <span className="min-w-0">
          <span className="block font-heading font-semibold">Activities</span>
          <span className="block truncate text-sm text-muted-foreground">{current?.title ?? "Overview"}</span>
        </span>
        <ChevronDown aria-hidden className={cn("size-5 shrink-0 transition-transform", isOpen && "rotate-180")} />
      </button>
      <nav aria-label="Activities" className={cn("min-h-0 flex-1 flex-col lg:flex", isOpen ? "flex max-lg:border-t" : "hidden")}>
        <div className="min-h-0 flex-1 scrollbar-slim space-y-4 p-3 lg:overflow-y-auto">
          <button type="button" aria-current={current ? undefined : "page"} onClick={() => select("overview")} className={cn(NAV_ITEM, "items-center font-medium", !current && NAV_ITEM_ACTIVE)}>
            <span className="grid size-6 shrink-0 place-items-center">
              <Info aria-hidden className="size-4.5" />
            </span>
            Overview
          </button>
          {modules.map((module, i) => (
            <div key={module.id}>
              <p className="flex items-baseline justify-between gap-2 px-2.5 text-sm font-semibold">
                <span className="min-w-0">{module.title}</span>
                <span className="shrink-0 text-xs font-bold text-primary-ink tabular-nums">
                  {module.lessons.filter((lesson) => completedLessonIds.includes(lesson.id)).length}/{assignment.lessonsPerModule[i] ?? module.lessons.length}
                  <span className="sr-only"> complete</span>
                </span>
              </p>
              <ul className="mt-1.5 grid gap-1">
                {module.lessons.map((lesson, l) => (
                  <LessonNavItem
                    key={lesson.id}
                    lesson={lesson}
                    isDone={completedLessonIds.includes(lesson.id)}
                    isSelected={lesson.id === selectedId}
                    isFirst={l === 0}
                    isLast={l === module.lessons.length - 1}
                    onSelect={() => select(lesson.id)}
                  />
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="shrink-0 border-t bg-muted p-3">
          <NextGoal data={data} />
        </div>
      </nav>
    </section>
  );
}

/** What the lessons lead to: the quiz, and then the certificate. */
function NextGoal({ data: { assignment, completedLessonIds, passMark, questionCount } }: { data: PlayerData }) {
  if (assignment.certificateId) {
    return <Goal icon={Award} title="Your certificate" detail="You passed the quiz" href={`/certificates?certificate=${assignment.certificateId}`} />;
  }
  if (completedLessonIds.length >= assignment.totalLessons) {
    return <Goal icon={ListChecks} title="Quiz" detail={`${plural(questionCount, "question")}, ${passMark}% to pass`} href={`/quiz?assignment=${assignment.id}`} />;
  }

  return <Goal icon={Lock} title="Quiz" detail="Opens when every activity is complete" />;
}

function Goal({ icon: Icon, title, detail, href }: { icon: typeof Lock; title: string; detail: string; href?: string }) {
  const content = (
    <>
      <span className="glossy grid size-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary-ink">
        <Icon aria-hidden className="size-4.5" />
      </span>
      <span className="min-w-0 flex-1 text-sm">
        <span className="block font-semibold">{title}</span>
        <span className="block text-xs text-muted-foreground">{detail}</span>
      </span>
    </>
  );

  return href ? (
    <Link href={href} className="flex items-center gap-3 rounded-lg border border-(--card-border) bg-card p-2.5 outline-none transition-colors hover:border-primary-strong focus-visible:ring-3 focus-visible:ring-ring/50">
      {content}
    </Link>
  ) : (
    <div className="flex items-center gap-3 p-1">{content}</div>
  );
}
