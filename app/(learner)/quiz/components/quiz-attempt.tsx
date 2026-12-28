"use client";

import { ArrowLeft, ArrowRight, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { OptionCards } from "@/components/data-entry/option-cards";
import { Panel } from "@/components/design-system/panel";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Notice } from "@/components/feedback/notice";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import type { AttemptResult, LearnerQuiz } from "@/lib/validations/learning";

import { useSubmitAttempt } from "../data/queries";

interface QuizAttemptProps {
  quiz: LearnerQuiz;
  attemptKey: string;
  onDone: (result: AttemptResult) => void;
}

export function QuizAttempt({ quiz, attemptKey, onDone }: QuizAttemptProps) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isConfirming, setIsConfirming] = useState(false);
  const submit = useSubmitAttempt(quiz.assignmentId);
  const heading = useRef<HTMLLegendElement>(null);
  const { questions } = quiz;
  const question = questions[index];
  const answered = questions.filter((item) => answers[item.id]).length;
  const isLast = index === questions.length - 1;
  const missing = questions.length - answered;

  // Moves screen readers and the keyboard to the new question.
  useEffect(() => heading.current?.focus(), [index]);

  if (!question) return null;

  const send = () =>
    submit.mutate(
      { idempotencyKey: attemptKey, answers },
      { onSuccess: onDone, onSettled: () => setIsConfirming(false) },
    );

  return (
    <Panel>
      <div className="space-y-6 sm:p-3">
        <nav aria-label="Questions" className="space-y-3">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {answered} of {questions.length} answered
          </p>
          <ol className="flex flex-wrap gap-2">
            {questions.map((item, i) => (
              <li key={item.id}>
                <button
                  type="button"
                  aria-label={`Question ${i + 1}, ${answers[item.id] ? "answered" : "not answered"}`}
                  aria-current={i === index ? "step" : undefined}
                  onClick={() => setIndex(i)}
                  className={cn(
                    "size-10 rounded-lg border text-sm font-semibold tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    answers[item.id] ? "border-primary-strong bg-primary-soft text-primary-ink" : "border-input text-muted-foreground",
                    i === index && "ring-2 ring-primary-strong ring-offset-2 ring-offset-transparent",
                  )}
                >
                  {i + 1}
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <fieldset>
          <legend ref={heading} tabIndex={-1} className="mb-4 font-heading text-xl leading-snug font-semibold outline-none">
            {question.prompt}
          </legend>
          <OptionCards
            name={question.id}
            options={question.options}
            value={[answers[question.id] ?? ""]}
            onChange={([id = ""]) => setAnswers((current) => ({ ...current, [question.id]: id }))}
          />
        </fieldset>
        {submit.isError ? <Notice tone="critical">{getErrorMessage(submit.error)}</Notice> : null}
        <div className="flex items-center justify-between gap-3">
          <Button variant="outline" disabled={index === 0} onClick={() => setIndex(index - 1)}>
            <ArrowLeft /> Previous
          </Button>
          {isLast ? (
            <Button disabled={missing > 0} onClick={() => setIsConfirming(true)}>
              <Send /> Submit answers
            </Button>
          ) : (
            <Button onClick={() => setIndex(index + 1)}>
              Next <ArrowRight />
            </Button>
          )}
        </div>
        {isLast && missing > 0 ? (
          <p className="text-right text-sm text-muted-foreground">Answer {missing} more {missing === 1 ? "question" : "questions"} to submit.</p>
        ) : null}
      </div>
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title="Submit your answers?"
        description="You can't change them after this. If you don't pass, you can try again."
        confirmLabel={submit.isPending ? "Submitting…" : "Submit answers"}
        isPending={submit.isPending}
        onConfirm={send}
      />
    </Panel>
  );
}
