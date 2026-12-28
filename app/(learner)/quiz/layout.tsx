import { RequireRole } from "@/features/users/components/require-role";

import { QuizSkeleton } from "./components/quiz-skeleton";

export default function QuizLayout({
  children,
}: LayoutProps<"/quiz">) {
  return (
    <RequireRole
      roles={["learner"]}
      skeleton={<QuizSkeleton />}
    >
      {children}
    </RequireRole>
  );
}
