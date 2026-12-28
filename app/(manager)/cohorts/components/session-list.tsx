"use client";

import { CalendarPlus, ClipboardCheck, Pencil, Video, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Panel } from "@/components/design-system/panel";
import { StatusBadge } from "@/components/design-system/status-badge";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { EmptyState } from "@/components/feedback/empty-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { SessionSummary } from "@/features/cohorts/components/session-summary";
import { getErrorMessage } from "@/lib/api/types";
import { isPast } from "@/lib/utils/format";
import type { Cohort, CohortSession } from "@/lib/validations/cohort";

import { useCancelSession } from "../data/queries";
import { AttendanceDrawer } from "./attendance-drawer";
import { SessionDrawer } from "./session-drawer";

type Open = { type: "form" | "attendance" | "cancel"; session?: CohortSession } | null;

/** The cohort's sessions: first what is planned, then what has started or ended. */
export function SessionList({ cohort }: { cohort: Cohort }) {
  const [open, setOpen] = useState<Open>(null);
  const cancel = useCancelSession();
  const close = () => setOpen(null);
  const upcoming = cohort.sessions.filter((session) => !isPast(session.startsAt));
  const past = cohort.sessions.filter((session) => isPast(session.startsAt)).toReversed();
  const scheduleButton = (
    <Button onClick={() => setOpen({ type: "form" })}>
      <CalendarPlus /> Schedule a session
    </Button>
  );

  return (
    <div className="min-w-0 space-y-5">
      <Panel title="Upcoming sessions" action={upcoming.length ? scheduleButton : undefined} flush>
        {upcoming.length ? (
          <ul className="divide-y border-t">
            {upcoming.map((session) => (
              <li key={session.id} className="flex flex-wrap items-start gap-3 p-4 sm:px-5">
                <SessionSummary session={session} isQuiet={session.isCancelled} meta={session.isCancelled ? <StatusBadge tone="critical">Cancelled</StatusBadge> : null} />
                {session.isCancelled ? null : (
                  <div className="flex flex-wrap gap-2 max-sm:w-full">
                    {session.mode === "online" ? (
                      <a href={session.place} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline", size: "sm" })}>
                        <Video /> Open link
                      </a>
                    ) : null}
                    <Button variant="outline" size="sm" aria-label={`Edit ${session.title}`} onClick={() => setOpen({ type: "form", session })}>
                      <Pencil /> Edit
                    </Button>
                    <Button variant="outline" size="sm" aria-label={`Cancel ${session.title}`} onClick={() => setOpen({ type: "cancel", session })}>
                      <X /> Cancel
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={CalendarPlus} title="No sessions planned" description="Plan a call or a meeting for this cohort." action={scheduleButton} className="py-8" />
        )}
      </Panel>
      {past.length ? (
        <Panel title="Past sessions" flush>
          <ul className="divide-y border-t">
            {past.map((session) => (
              <li key={session.id} className="flex flex-wrap items-start gap-3 p-4 sm:px-5">
                <SessionSummary session={session} isQuiet meta={<AttendanceBadge session={session} cohort={cohort} />} />
                {session.isCancelled ? null : (
                  <Button variant="outline" size="sm" aria-label={`Attendance for ${session.title}`} onClick={() => setOpen({ type: "attendance", session })}>
                    <ClipboardCheck /> Attendance
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
      <SessionDrawer open={open?.type === "form"} cohortId={cohort.id} session={open?.session} onClose={close} />
      <AttendanceDrawer session={open?.type === "attendance" ? open.session : undefined} members={cohort.members} onClose={close} />
      <ConfirmDialog
        open={open?.type === "cancel"}
        onOpenChange={(next) => !next && close()}
        title={`Cancel ${open?.session?.title ?? "this session"}?`}
        description="Everyone in the cohort gets a notification."
        confirmLabel="Cancel session"
        isDestructive
        isPending={cancel.isPending}
        onConfirm={() =>
          open?.session &&
          cancel.mutate(open.session.id, {
            onSuccess: () => toast.success("Session cancelled"),
            onError: (error) => toast.error(getErrorMessage(error)),
            onSettled: close,
          })
        }
      />
    </div>
  );
}

function AttendanceBadge({ session, cohort }: { session: CohortSession; cohort: Cohort }) {
  if (session.isCancelled) return <StatusBadge tone="critical">Cancelled</StatusBadge>;
  const marks = cohort.members.flatMap(({ id }) => session.attendance[id] ?? []);
  if (!marks.length) return <StatusBadge tone="warning">Attendance not taken</StatusBadge>;

  return <StatusBadge tone="success">{marks.filter((mark) => mark === "present").length} of {marks.length} came</StatusBadge>;
}
