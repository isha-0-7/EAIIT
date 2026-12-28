import { TablePageSkeleton } from "@/components/feedback/page-skeletons";
import { RequireRole } from "@/features/users/components/require-role";

export default function AuditLayout({
  children,
}: LayoutProps<"/audit">) {
  return (
    <RequireRole
      roles={["platform_admin", "tenant_admin"]}
      skeleton={<TablePageSkeleton filters={3} actions={1} />}
    >
      {children}
    </RequireRole>
  );
}
