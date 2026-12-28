import { RequireRole } from "@/features/users/components/require-role";

export default function CohortsLayout({
  children,
}: LayoutProps<"/cohorts">) {
  return <RequireRole roles={["manager"]}>{children}</RequireRole>;
}
