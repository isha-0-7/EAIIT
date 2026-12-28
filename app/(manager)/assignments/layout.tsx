import { ReportPageSkeleton } from "@/features/analytics/components/report-skeleton";
import { RequireRole } from "@/features/users/components/require-role";

export default function AssignmentsLayout({
  children,
}: LayoutProps<"/assignments">) {
  return (
    <RequireRole
      roles={["manager"]}
      skeleton={<ReportPageSkeleton />}
    >
      {children}
    </RequireRole>
  );
}
