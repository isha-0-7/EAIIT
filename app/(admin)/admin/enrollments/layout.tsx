import { TablePageSkeleton } from "@/components/feedback/page-skeletons";
import { RequireRole } from "@/features/users/components/require-role";

export default function AdminEnrollmentsLayout({
  children,
}: LayoutProps<"/admin/enrollments">) {
  return (
    <RequireRole
      roles={["tenant_admin"]}
      skeleton={<TablePageSkeleton filters={2} actions={1} />}
    >
      {children}
    </RequireRole>
  );
}
