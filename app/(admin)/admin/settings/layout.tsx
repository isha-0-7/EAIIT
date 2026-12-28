import { SplitSkeleton } from "@/components/feedback/page-skeletons";
import { RequireRole } from "@/features/users/components/require-role";

export default function AdminSettingsLayout({
  children,
}: LayoutProps<"/admin/settings">) {
  return (
    <RequireRole
      roles={["tenant_admin"]}
      skeleton={<SplitSkeleton className="lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]" />}
    >
      {children}
    </RequireRole>
  );
}
