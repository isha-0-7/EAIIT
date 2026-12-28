"use client";

import { Pencil, Trash2, UsersRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { Panel } from "@/components/design-system/panel";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { EmptyState } from "@/components/feedback/empty-state";
import { QueryView } from "@/components/feedback/query-view";
import { PageHeader } from "@/components/layouts/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/types";
import { useUrlState } from "@/lib/utils/use-url-state";
import type { Cohort } from "@/lib/validations/cohort";

import { useCohorts, useDeleteCohort } from "../data/queries";
import { CohortDrawer } from "./cohort-drawer";
import { MemberList } from "./member-list";
import { SessionList } from "./session-list";
import { CohortDetailsSkeleton } from "./cohort-skeleton";

export function CohortDetails({ id }: { id: string }) {
  return (
    <QueryView query={useCohorts()} skeleton={<CohortDetailsSkeleton />}>
      {(cohorts) => {
        const cohort = cohorts.find((item) => item.id === id);

        return cohort ? (
          <Details cohort={cohort} />
        ) : (
          <Panel>
            <EmptyState icon={UsersRound} title="This cohort isn't in your list" action={<Link href="/cohorts" className={buttonVariants()}>See your cohorts</Link>} />
          </Panel>
        );
      }}
    </QueryView>
  );
}

function Details({ cohort }: { cohort: Cohort }) {
  const { set } = useUrlState();
  const [open, setOpen] = useState<"edit" | "delete" | null>(null);
  const remove = useDeleteCohort();

  return (
    <>
      <PageHeader
        title={cohort.name}
        description={cohort.courseTitle}
        crumbs={[{ label: "Cohorts", href: "/cohorts" }]}
        actions={
          <>
            <Button variant="outline" onClick={() => setOpen("delete")}>
              <Trash2 /> Delete
            </Button>
            <Button variant="outline" onClick={() => setOpen("edit")}>
              <Pencil /> Edit cohort
            </Button>
          </>
        }
      />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <SessionList cohort={cohort} />
        <MemberList cohort={cohort} />
      </div>
      <CohortDrawer open={open === "edit"} cohort={cohort} onClose={() => setOpen(null)} />
      <ConfirmDialog
        open={open === "delete"}
        onOpenChange={(next) => !next && setOpen(null)}
        title={`Delete ${cohort.name}?`}
        description="This cancels its upcoming sessions and removes its attendance records. Course progress stays."
        confirmLabel="Delete cohort"
        isDestructive
        isPending={remove.isPending}
        onConfirm={() =>
          remove.mutate(cohort.id, {
            onSuccess: () => {
              toast.success("Cohort deleted");
              set({ cohort: "" });
            },
            onError: (error) => {
              setOpen(null);
              toast.error(getErrorMessage(error));
            },
          })
        }
      />
    </>
  );
}
