import { RequireRole } from "@/features/users/components/require-role";

export default function HomeLayout({
  children,
}: LayoutProps<"/home">) {
  return <RequireRole roles={["learner"]}>{children}</RequireRole>;
}
