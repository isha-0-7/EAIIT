import { TablePageSkeleton } from "@/components/feedback/page-skeletons";
import { RequireRole } from "@/features/users/components/require-role";

export default function AdminPeopleLayout({
  children,
}: LayoutProps<"/admin/people">) {
  return (
    <RequireRole
      roles={["tenant_admin"]}
      skeleton={<TablePageSkeleton filters={2} actions={1} />}
    >
      {children}
    </RequireRole>
  );
}
