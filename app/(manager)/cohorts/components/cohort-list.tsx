"use client";

import { CalendarPlus, UsersRound } from "lucide-react";
import { useState } from "react";

import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { CardGridSkeleton } from "@/components/feedback/skeletons";
import { QueryView } from "@/components/feedback/query-view";
import { CardGrid } from "@/components/layouts/card-grid";
import { PageHeader } from "@/components/layouts/page-header";
import { Button } from "@/components/ui/button";

import { useCohorts } from "../data/queries";
import { CohortCard } from "./cohort-card";
import { CohortDrawer } from "./cohort-drawer";

export function CohortList() {
  const [isCreating, setIsCreating] = useState(false);
  const createButton = (
    <Button onClick={() => setIsCreating(true)}>
      <UsersRound /> Create cohort
    </Button>
  );

  return (
    <>
      <PageHeader title="Cohorts" description="Groups of your team who take a course together." actions={createButton} />
      <QueryView query={useCohorts()} skeleton={<CardGridSkeleton count={4} />}>
        {(cohorts) =>
          cohorts.length ? (
            <CardGrid>
              {cohorts.map((cohort) => (
                <li key={cohort.id} className="grid">
                  <CohortCard cohort={cohort} />
                </li>
              ))}
            </CardGrid>
          ) : (
            <Panel>
              <EmptyState icon={CalendarPlus} title="No cohorts yet" description="Group learners who take the same course, and plan sessions for them." action={createButton} />
            </Panel>
          )
        }
      </QueryView>
      <CohortDrawer open={isCreating} onClose={() => setIsCreating(false)} />
    </>
  );
}
