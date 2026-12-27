import { RequireRole } from "@/features/users/components/require-role";

export default function MyLearningLayout({
  children,
}: LayoutProps<"/my-learning">) {
  return <RequireRole roles={["learner"]}>{children}</RequireRole>;
}
