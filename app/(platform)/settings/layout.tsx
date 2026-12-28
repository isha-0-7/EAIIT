import { FormPanelSkeleton } from "@/components/feedback/page-skeletons";
import { RequireRole } from "@/features/users/components/require-role";

export default function SettingsLayout({
  children,
}: LayoutProps<"/settings">) {
  return (
    <RequireRole
      // Tenant admins have their own at /admin/settings.
      roles={["platform_admin", "author", "reviewer", "manager", "learner"]}
      skeleton={<FormPanelSkeleton />}
    >
      {children}
    </RequireRole>
  );
}
