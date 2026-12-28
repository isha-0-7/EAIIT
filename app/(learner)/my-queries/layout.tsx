import { RequireRole } from "@/features/users/components/require-role";

export default function MyQueriesLayout({
  children,
}: LayoutProps<"/my-queries">) {
  return <RequireRole roles={["learner"]}>{children}</RequireRole>;
}
