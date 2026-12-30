"use client";

import { useId, useState } from "react";

import { TextareaField } from "@/components/data-entry/field";
import { OptionCards } from "@/components/data-entry/option-cards";
import { Notice } from "@/components/feedback/notice";
import { Button } from "@/components/ui/button";
import type { FeedbackQuestion } from "@/lib/validations/activities";

import type { ActivityProps } from "./types";

export function FeedbackActivity({ activity, session }: ActivityProps<"feedback">) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  if (session.responses.some((response) => response.isMine)) {
    return <Notice tone="success" title="Thank you">Your feedback was sent.</Notice>;
  }
  const isReady = activity.questions.every((question) => !question.isRequired || answers[question.id]?.trim());

  return (
    <form
      className="space-y-7"
      onSubmit={(event) => {
        event.preventDefault();
        session.send({ type: "feedback", answers });
      }}
    >
      {activity.questions.map((question) => (
        <Question key={question.id} question={question} value={answers[question.id] ?? ""} onChange={(value) => setAnswers((current) => ({ ...current, [question.id]: value }))} />
      ))}
      <Button type="submit" disabled={session.isPreview || session.isSending || !isReady}>
        Send feedback
      </Button>
    </form>
  );
}

interface QuestionProps {
  question: FeedbackQuestion;
  value: string;
  onChange: (value: string) => void;
}

function Question({ question, value, onChange }: QuestionProps) {
  const name = useId();

  if (question.kind === "text") {
    return <TextareaField label={question.prompt} isRequired={question.isRequired} rows={3} value={value} onChange={(event) => onChange(event.target.value)} />;
  }

  return (
    <fieldset>
      <legend className="mb-3 text-sm font-semibold">
        {question.prompt}
        {question.isRequired ? <span className="text-critical"><span aria-hidden> *</span><span className="sr-only"> (required)</span></span> : null}
      </legend>
      {question.kind === "choice" ? (
        <OptionCards name={name} options={question.options} value={[value]} onChange={([id = ""]) => onChange(id)} />
      ) : (
        <div className="w-fit space-y-1.5 text-sm text-muted-foreground">
          <div className="flex gap-2">
          {["1", "2", "3", "4", "5"].map((rating) => (
            <label
              key={rating}
              className="grid size-10 cursor-pointer place-items-center rounded-lg border border-input font-semibold text-foreground hover:bg-accent has-checked:border-primary-strong has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
            >
              <input type="radio" name={name} value={rating} checked={value === rating} onChange={() => onChange(rating)} className="sr-only" />
              {rating}
            </label>
          ))}
          </div>
          <p className="flex justify-between">
            <span>Poor</span>
            <span>Excellent</span>
          </p>
        </div>
      )}
    </fieldset>
  );
}
