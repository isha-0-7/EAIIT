"use client";

import { CircleCheck, CircleX, RotateCcw } from "lucide-react";
import { useState } from "react";

import { OptionCards } from "@/components/data-entry/option-cards";
import { Notice } from "@/components/feedback/notice";
import { Button } from "@/components/ui/button";
import { plural } from "@/lib/utils/format";
import type { ResponseDataOf } from "@/lib/validations/activity-responses";

import type { ActivityProps } from "./types";

export function QuizActivity({ activity, session }: ActivityProps<"quiz">) {
  const { questions, passMark, maxAttempts, instructions } = activity;
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isRetrying, setIsRetrying] = useState(false);
  const attempts = session.responses.flatMap(({ data }) => (data.type === "quiz" ? [data] : []));
  const result = attempts.find((attempt) => attempt.passed) ?? attempts.at(-1);
  const left = maxAttempts ? maxAttempts - attempts.length : null;

  if (result && !isRetrying) {
    const canRetry = !result.passed && left !== 0;
    return (
      <div className="space-y-5">
        <Notice
          tone={result.passed ? "success" : "warning"}
          title={result.passed ? `You passed with ${result.score}%` : `You scored ${result.score}%`}
          action={
            canRetry ? (
              <Button
                variant="outline"
                onClick={() => {
                  setAnswers({});
                  setIsRetrying(true);
                }}
              >
                <RotateCcw /> Try again
              </Button>
            ) : null
          }
        >
          {result.passed ? null : `You need ${passMark}% to pass.`}
          {result.passed || left === null ? null : left ? ` You have ${plural(left, "attempt")} left.` : " You have no attempts left, and can continue with the course."}
        </Notice>
        <Answers questions={questions} result={result} />
      </div>
    );
  }

  return (
    <form
      className="space-y-7"
      onSubmit={(event) => {
        event.preventDefault();
        session.send({ type: "quiz", answers }, () => setIsRetrying(false));
      }}
    >
      <p className="text-sm text-muted-foreground">
        {instructions} You need {passMark}% to pass.
      </p>
      {questions.map((question, i) => (
        <fieldset key={question.id}>
          <legend className="mb-3 font-semibold">
            {i + 1}. {question.prompt}
          </legend>
          <OptionCards name={question.id} options={question.options} value={[answers[question.id] ?? ""]} onChange={([id = ""]) => setAnswers((current) => ({ ...current, [question.id]: id }))} />
        </fieldset>
      ))}
      <Button type="submit" disabled={session.isPreview || session.isSending || !questions.every((question) => answers[question.id])}>
        {session.isSending ? "Checking…" : "Check my answers"}
      </Button>
    </form>
  );
}

interface AnswersProps {
  questions: ActivityProps<"quiz">["activity"]["questions"];
  result: ResponseDataOf<"quiz">;
}

function Answers({ questions, result }: AnswersProps) {
  return (
    <ol className="space-y-3">
      {questions.map((question) => {
        const answer = result.answers.find((item) => item.questionId === question.id);
        if (!answer) return null;
        const Icon = answer.isCorrect ? CircleCheck : CircleX;
        return (
          <li key={question.id} className="flex gap-3 rounded-xl border p-4 text-sm">
            <Icon aria-hidden className={answer.isCorrect ? "size-5 shrink-0 text-success" : "size-5 shrink-0 text-critical"} />
            <div className="space-y-1">
              <p className="font-semibold">{question.prompt}</p>
              <p className="text-muted-foreground">
                {answer.isCorrect ? "Correct." : "Not correct."} {answer.explanation}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
