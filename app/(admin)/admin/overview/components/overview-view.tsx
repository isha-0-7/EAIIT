"use client";

import { UserPlus, UserRoundCheck } from "lucide-react";
import Link from "next/link";

import { QueryView } from "@/components/feedback/query-view";
import { PageHeader } from "@/components/layouts/page-header";
import { buttonVariants } from "@/components/ui/button";
import { useCan, useSession } from "@/features/users/queries";

import { useDashboard } from "../data/queries";
import { ActivityPanel } from "./activity-panel";
import { CompletionPanel } from "./completion-panel";
import { KpiGrid } from "./kpi-grid";
import { OrganizationActivityPanel } from "./organization-activity-panel";
import { PendingPanel } from "./pending-panel";
import { TrendPanel } from "./trend-panel";
import { OverviewSkeleton } from "./overview-skeleton";

const COLUMNS = "grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]";

export function OverviewView() {
  const query = useDashboard();
  const { data: session } = useSession();
  const canAssign = useCan("assignments:manage");

  const actions = canAssign ? (
    <>
      <Link href="/admin/people" className={buttonVariants({ variant: "outline" })}>
        <UserPlus /> Manage people
      </Link>
      <Link href="/admin/enrollments?assign=1" className={buttonVariants()}>
        <UserRoundCheck /> Assign a course
      </Link>
    </>
  ) : null;

  return (
    <>
      <PageHeader
        title={`Hello, ${session?.name.split(" ")[0] ?? "there"}`}
        description={
          canAssign ? "How training is going across your organization." : "How every customer organization is doing."
        }
      />
      <QueryView query={query} skeleton={<OverviewSkeleton />}>
        {(data) => (
          <div className="space-y-5">
            <div className={COLUMNS}>
              <CompletionPanel totals={data.completion} isPlatform={data.scope === "platform"} action={actions} />
              <PendingPanel items={data.pending} />
            </div>
            <KpiGrid data={data} />
            <div className={COLUMNS}>
              <TrendPanel trend={data.trend} />
              <ActivityPanel items={data.recent} />
            </div>
            {data.organizationActivity.length ? <OrganizationActivityPanel rows={data.organizationActivity} /> : null}
          </div>
        )}
      </QueryView>
    </>
  );
}
