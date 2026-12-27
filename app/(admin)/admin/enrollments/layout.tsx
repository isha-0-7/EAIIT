import { RequireRole } from "@/features/users/components/require-role";

export default function AdminEnrollmentsLayout({
  children,
}: LayoutProps<"/admin/enrollments">) {
  return <RequireRole roles={["tenant_admin"]}>{children}</RequireRole>;
}
