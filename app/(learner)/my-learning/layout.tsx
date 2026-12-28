import { RequireRole } from "@/features/users/components/require-role";

import { MyLearningSkeleton } from "./components/my-learning-skeleton";

export default function MyLearningLayout({
  children,
}: LayoutProps<"/my-learning">) {
  return (
    <RequireRole
      roles={["learner"]}
      skeleton={<MyLearningSkeleton />}
    >
      {children}
    </RequireRole>
  );
}
