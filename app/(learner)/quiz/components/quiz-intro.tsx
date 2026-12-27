import { Award } from "lucide-react";
import Link from "next/link";

import { Panel } from "@/components/design-system/panel";
import { Notice } from "@/components/feedback/notice";
import { Button, buttonVariants } from "@/components/ui/button";
import type { LearnerQuiz } from "@/lib/validations/learning";

export function QuizIntro({ quiz, onStart }: { quiz: LearnerQuiz; onStart: () => void }) {
  if (quiz.hasPassed) {
    return (
      <Panel>
        <div className="space-y-5">
          <Notice tone="success" title={`You passed with ${quiz.bestScore}%`}>
            You don&apos;t need to take this quiz again.
          </Notice>
          <Link href={`/certificates?certificate=${quiz.certificateId}`} className={buttonVariants()}>
            <Award /> View certificate
          </Link>
        </div>
      </Panel>
    );
  }

  return (
    <Panel>
      <div className="space-y-6 sm:p-3">
        <p className="text-lg leading-relaxed">{quiz.instructions}</p>
        <dl className="grid grid-cols-3 gap-4 text-sm">
          <Fact label="Questions" value={String(quiz.questions.length)} />
          <Fact label="Pass mark" value={`${quiz.passMark}%`} />
          <Fact label={quiz.attemptCount ? "Best score" : "Attempts"} value={quiz.bestScore === null ? "No limit" : `${quiz.bestScore}%`} />
        </dl>
        <Button size="lg" onClick={onStart}>
          {quiz.attemptCount ? "Try again" : "Start the quiz"}
        </Button>
      </div>
    </Panel>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-muted p-3 sm:p-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-heading text-xl font-bold sm:text-2xl">{value}</dd>
    </div>
  );
}
