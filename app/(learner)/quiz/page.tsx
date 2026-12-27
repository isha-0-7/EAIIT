import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { QuizView } from "./components/quiz-view";

export const metadata: Metadata = { title: "Quiz" };

export default function QuizPage() {
  return (
    <PageBody>
      <QuizView />
    </PageBody>
  );
}
