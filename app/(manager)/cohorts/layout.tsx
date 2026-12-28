import { RequireRole } from "@/features/users/components/require-role";

import { CohortDetailsSkeleton, CohortListSkeleton } from "./components/cohort-skeleton";

export default function CohortsLayout({
  children,
}: LayoutProps<"/cohorts">) {
  return (
    <RequireRole
      roles={["manager"]}
      skeleton={<CohortListSkeleton />}
      detail={{ param: "cohort", skeleton: <CohortDetailsSkeleton /> }}
    >
      {children}
    </RequireRole>
  );
}
