"use client";

import { QueryView } from "@/components/feedback/query-view";
import { PageHeader } from "@/components/layouts/page-header";
import { useSession } from "@/features/users/queries";

import { useReviewDashboard } from "../data/queries";
import { AuthorsPanel } from "./authors-panel";
import { DashboardSkeleton } from "./dashboard-skeleton";
import { DecisionsPanel } from "./decisions-panel";
import { TOP_COLUMNS } from "./layout-columns";
import { RecentPanel } from "./recent-panel";
import { ReviewHistory } from "./review-history";
import { ReviewStatStrip } from "./review-stat-strip";
import { WaitingPanel } from "./waiting-panel";

/** The reviewer's own work: what waits, what they decided, and how that changed. */
export function DashboardView() {
  const { data: session } = useSession();

  return (
    <>
      <PageHeader title={`Hello, ${session?.name.split(" ")[0] ?? "there"}`} description="What waits for you, and how your reviews are going." />
      <QueryView query={useReviewDashboard()} skeleton={<DashboardSkeleton />}>
        {({ stats, trends, authors, recent }) => (
          <div className="space-y-5">
            <div className={TOP_COLUMNS}>
              <DecisionsPanel stats={stats} />
              <WaitingPanel />
            </div>
            <ReviewStatStrip stats={stats} trends={trends} />
            <ReviewHistory />
            <div className="grid gap-5 lg:grid-cols-2">
              <AuthorsPanel authors={authors} />
              <RecentPanel decisions={recent} />
            </div>
          </div>
        )}
      </QueryView>
    </>
  );
}
