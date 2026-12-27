import { RequireRole } from "@/features/users/components/require-role";

export default function QuizLayout({
  children,
}: LayoutProps<"/quiz">) {
  return <RequireRole roles={["learner"]}>{children}</RequireRole>;
}
