import { RequireRole } from "@/features/users/components/require-role";

export default function PlayerLayout({
  children,
}: LayoutProps<"/player">) {
  return <RequireRole roles={["learner"]}>{children}</RequireRole>;
}
