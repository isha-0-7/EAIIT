"use client";

import { CircleCheck, ListChecks } from "lucide-react";
import { useState } from "react";

import { SelectField } from "@/components/data-entry/field";
import { RichContent } from "@/editor/blocks/rich-content";
import { PREVIEW_SESSION } from "@/features/learning/components/activities/types";
import { ActivityView } from "@/features/learning/components/activities/activity-view";
import { cn } from "@/lib/utils";
import { formatMinutes, plural } from "@/lib/utils/format";
import { isDocEmpty } from "@/lib/utils/rich-doc";
import { toLearnerActivity } from "@/lib/validations/activities";
import type { CourseContent, Quiz } from "@/lib/validations/course";

import { ACTIVITY_TYPES } from "../activity-types";
import { ActivityIcon } from "./activity-icon";

const QUIZ = "quiz";

/** The course as learners see it, with the quiz answers marked for reviewers. */
export function CoursePreview({ content }: { content: CourseContent }) {
  const lessons = content.modules.flatMap((module) => module.lessons);
  const [selectedId, setSelectedId] = useState(lessons[0]?.id ?? QUIZ);
  const lesson = lessons.find((item) => item.id === selectedId);
  const quizLabel = `Quiz, ${plural(content.quiz.questions.length, "question")}`;
  const options = [
    ...content.modules.flatMap((module, m) =>
      module.lessons.map((item, l) => ({ value: item.id, label: `${m + 1}.${l + 1} ${item.title}` })),
    ),
    { value: QUIZ, label: quizLabel },
  ];

  return (
    <div className="surface grid overflow-clip rounded-2xl md:grid-cols-[15rem_minmax(0,1fr)]">
      <div className="border-b p-4 md:hidden">
        <SelectField label="Go to" options={options} value={selectedId} onChange={setSelectedId} />
      </div>
      <nav aria-label="Course contents" className="hidden space-y-5 border-r p-4 md:block">
        {content.modules.map((module) => (
          <div key={module.id}>
            <p className="px-2 text-sm font-semibold">{module.title}</p>
            <ul className="mt-1.5 space-y-0.5">
              {module.lessons.map((item) => (
                <li key={item.id}>
                  <OutlineButton isActive={item.id === selectedId} onClick={() => setSelectedId(item.id)}>
                    <ActivityIcon type={item.activity.type} /> {item.title}
                  </OutlineButton>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <OutlineButton isActive={!lesson} onClick={() => setSelectedId(QUIZ)}>
          <ListChecks aria-hidden className="size-4 shrink-0" /> {quizLabel}
        </OutlineButton>
      </nav>
      <article className="min-w-0 p-5 sm:p-8">
        {lesson ? (
          <div className="mx-auto max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight">{lesson.title}</h2>
            <p className="mt-1 mb-6 text-sm text-muted-foreground">
              {ACTIVITY_TYPES[lesson.activity.type].label}, {formatMinutes(lesson.minutes)}
            </p>
            {lesson.activity.type === "quiz" ? (
              <div className="space-y-6">
                {isDocEmpty(lesson.doc) ? null : <RichContent doc={lesson.doc} />}
                <QuizQuestions quiz={lesson.activity} />
              </div>
            ) : (
              <ActivityView key={lesson.id} lesson={{ doc: lesson.doc, activity: toLearnerActivity(lesson.activity) }} session={PREVIEW_SESSION} />
            )}
          </div>
        ) : (
          <QuizPreview quiz={content.quiz} />
        )}
      </article>
    </div>
  );
}

function OutlineButton({ isActive, ...props }: React.ComponentProps<"button"> & { isActive: boolean }) {
  return (
    <button
      type="button"
      aria-current={isActive || undefined}
      className={cn(
        "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        isActive ? "bg-primary-soft font-semibold text-primary-ink" : "text-muted-foreground hover:bg-accent hover:text-foreground",
      )}
      {...props}
    />
  );
}

function QuizPreview({ quiz }: { quiz: Quiz }) {
  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="mb-1 text-2xl font-bold tracking-tight">Quiz</h2>
      <QuizQuestions quiz={quiz} />
    </div>
  );
}

function QuizQuestions({ quiz }: { quiz: Quiz }) {
  return (
    <div>
      <p className="text-sm text-muted-foreground">
        {quiz.instructions} The pass mark is {quiz.passMark}%.
      </p>
      <ol className="mt-6 space-y-8">
        {quiz.questions.map((question, i) => (
          <li key={question.id}>
            <p className="font-semibold">
              {i + 1}. {question.prompt || "No question text yet"}
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              {question.options.map((option) => {
                const isCorrect = option.id === question.correctOptionId;
                return (
                  <li key={option.id} className={cn("flex items-center gap-2 rounded-lg border px-3 py-2.5", isCorrect && "border-success bg-success-soft font-semibold")}>
                    <span className="flex-1">{option.text || "Empty answer"}</span>
                    {isCorrect ? (
                      <span className="flex items-center gap-1 text-success">
                        <CircleCheck aria-hidden className="size-4" /> Correct
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
            {question.explanation ? <p className="mt-2 text-sm text-muted-foreground">{question.explanation}</p> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
