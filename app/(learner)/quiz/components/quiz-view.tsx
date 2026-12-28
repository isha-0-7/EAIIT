"use client";

import { ListChecks, Lock } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { QueryView } from "@/components/feedback/query-view";
import { PageHeader } from "@/components/layouts/page-header";
import { buttonVariants } from "@/components/ui/button";
import { useUrlState } from "@/lib/utils/use-url-state";
import type { AttemptResult, LearnerQuiz } from "@/lib/validations/learning";
import { scrollPageToTop } from "@/lib/utils/page-scroll";

import { useQuiz } from "../data/queries";
import { QuizAttempt } from "./quiz-attempt";
import { QuizIntro } from "./quiz-intro";
import { QuizResult } from "./quiz-result";
import { QuizSkeleton } from "./quiz-skeleton";

export function QuizView() {
  const id = useUrlState().get("assignment");

  return id ? <LoadedQuiz key={id} id={id} /> : <NoQuiz />;
}

function LoadedQuiz({ id }: { id: string }) {
  return <QueryView query={useQuiz(id)} skeleton={<QuizSkeleton />}>{(quiz) => <Quiz quiz={quiz} />}</QueryView>;
}

type Step = { name: "intro" } | { name: "attempt"; key: string } | { name: "result"; result: AttemptResult };

function Quiz({ quiz }: { quiz: LearnerQuiz }) {
  const [step, setStep] = useState<Step>({ name: "intro" });
  // A new key for each attempt. Sending one attempt twice still counts once.
  const start = () => {
    setStep({ name: "attempt", key: crypto.randomUUID() });
    scrollPageToTop();
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Quiz"
        crumbs={[
          { label: "My learning", href: "/my-learning" },
          { label: quiz.courseTitle, href: `/player?assignment=${quiz.assignmentId}` },
        ]}
        description={quiz.courseTitle}
      />
      {step.name === "result" ? (
        <QuizResult quiz={quiz} result={step.result} onRetry={start} />
      ) : step.name === "attempt" ? (
        <QuizAttempt key={step.key} quiz={quiz} attemptKey={step.key} onDone={(result) => setStep({ name: "result", result })} />
      ) : quiz.isUnlocked ? (
        <QuizIntro quiz={quiz} onStart={start} />
      ) : (
        <Panel>
          <EmptyState
            icon={Lock}
            title="Finish the activities first"
            description="The quiz opens once every activity is complete."
            action={<Link href={`/player?assignment=${quiz.assignmentId}`} className={buttonVariants()}>Back to the course</Link>}
          />
        </Panel>
      )}
    </div>
  );
}

function NoQuiz() {
  return (
    <Panel>
      <EmptyState icon={ListChecks} title="Choose a course first" action={<Link href="/my-learning" className={buttonVariants()}>Go to my learning</Link>} />
    </Panel>
  );
}
