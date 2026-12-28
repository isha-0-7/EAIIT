import { RequireRole } from "@/features/users/components/require-role";

import { DashboardSkeleton } from "./components/dashboard-skeleton";

export default function ReviewDashboardLayout({
  children,
}: LayoutProps<"/review-dashboard">) {
  return (
    <RequireRole roles={["reviewer"]} skeleton={<DashboardSkeleton />}>
      {children}
    </RequireRole>
  );
}
