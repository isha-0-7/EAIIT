import { RequireRole } from "@/features/users/components/require-role";

export default function AdminPeopleLayout({
  children,
}: LayoutProps<"/admin/people">) {
  return <RequireRole roles={["tenant_admin"]}>{children}</RequireRole>;
}
