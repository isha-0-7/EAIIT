import { Award, CircleCheck, CircleX, RotateCcw } from "lucide-react";
import Link from "next/link";

import { Panel } from "@/components/design-system/panel";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AttemptResult, LearnerQuiz } from "@/lib/validations/learning";

interface QuizResultProps {
  quiz: LearnerQuiz;
  result: AttemptResult;
  onRetry: () => void;
}

export function QuizResult({ quiz, result, onRetry }: QuizResultProps) {
  const { passed, score, passMark, correctCount, questionCount } = result;
  const prompts = new Map(quiz.questions.map((question) => [question.id, question.prompt]));

  return (
    <div className="space-y-6">
      <Panel>
        <div role="status" className="space-y-5 sm:p-3">
          <div>
            <h2 className={cn("text-3xl font-bold tracking-tight", passed && "text-success")}>
              {passed ? "You passed" : "Not passed yet"}
            </h2>
            <p className="mt-1 text-muted-foreground">
              {correctCount} of {questionCount} answers were right. You needed {passMark}%.
            </p>
          </div>
          <div>
            <p className="font-heading text-6xl font-bold tracking-tighter">
              {score}
              <span className="text-3xl text-muted-foreground">%</span>
            </p>
            <div className="relative mt-4 h-3 rounded-full bg-track" aria-hidden>
              <div className={cn("h-full rounded-full", passed ? "bg-success" : "bg-chart-2")} style={{ width: `${score}%` }} />
              <span className="absolute -top-1 h-5 w-0.5 bg-foreground" style={{ left: `${passMark}%` }} />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {passed ? (
              <Link href={`/certificates?certificate=${result.certificateId}`} className={buttonVariants({ size: "lg" })}>
                <Award /> View certificate
              </Link>
            ) : (
              <>
                <Button size="lg" onClick={onRetry}>
                  <RotateCcw /> Try again
                </Button>
                <Link href={`/player?assignment=${quiz.assignmentId}`} className={buttonVariants({ variant: "outline", size: "lg" })}>
                  Review the course
                </Link>
              </>
            )}
          </div>
        </div>
      </Panel>
      <Panel title="Your answers" flush>
        <ol className="divide-y border-t">
          {result.answers.map((answer, i) => (
            <li key={answer.questionId} className="flex gap-3 px-4 py-4 text-sm sm:px-5">
              {answer.isCorrect ? (
                <CircleCheck role="img" aria-label="Right" className="size-5 shrink-0 text-success" />
              ) : (
                <CircleX role="img" aria-label="Wrong" className="size-5 shrink-0 text-critical" />
              )}
              <div className="space-y-1">
                <p className="font-medium">
                  {i + 1}. {prompts.get(answer.questionId)}
                </p>
                {answer.explanation ? <p className="text-muted-foreground">{answer.explanation}</p> : null}
              </div>
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}
