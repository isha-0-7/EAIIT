import { RequireRole } from "@/features/users/components/require-role";

export default function ReportsLayout({
  children,
}: LayoutProps<"/reports">) {
  return <RequireRole roles={["manager"]}>{children}</RequireRole>;
}
