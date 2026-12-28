import { TablePageSkeleton } from "@/components/feedback/page-skeletons";
import { RequireRole } from "@/features/users/components/require-role";

export default function EmailLogLayout({
  children,
}: LayoutProps<"/email-log">) {
  return (
    <RequireRole
      roles={["platform_admin", "tenant_admin"]}
      skeleton={<TablePageSkeleton columns={4} />}
    >
      {children}
    </RequireRole>
  );
}
