import { FormPanelSkeleton } from "@/components/feedback/page-skeletons";
import { RequireRole } from "@/features/users/components/require-role";

export default function SettingsLayout({
  children,
}: LayoutProps<"/settings">) {
  return (
    <RequireRole
      roles={["platform_admin"]}
      skeleton={<FormPanelSkeleton />}
    >
      {children}
    </RequireRole>
  );
}
