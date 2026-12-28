import { RequireRole } from "@/features/users/components/require-role";

import { OverviewSkeleton } from "./components/overview-skeleton";

export default function AdminOverviewLayout({
  children,
}: LayoutProps<"/admin/overview">) {
  return (
    <RequireRole
      roles={["platform_admin", "tenant_admin"]}
      skeleton={<OverviewSkeleton />}
    >
      {children}
    </RequireRole>
  );
}
